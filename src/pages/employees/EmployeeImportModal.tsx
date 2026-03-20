import { useState, useRef } from 'react'
import { UploadCloud, File, CheckCircle2, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import { cn, parseCSVLine } from '@/lib/utils'
import useHrStore from '@/stores/useHrStore'

export function EmployeeImportModal({
  onImportComplete,
  children,
}: {
  onImportComplete?: (data: any[]) => void
  children?: React.ReactNode
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>(
    'idle',
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { toast } = useToast()
  const { addEmployees } = useHrStore()

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0])
      setStatus('idle')
      setErrorMsg(null)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
      setStatus('idle')
      setErrorMsg(null)
    }
  }

  const processFile = async () => {
    if (!file) return
    setStatus('processing')
    setProgress(10)
    setErrorMsg(null)

    try {
      const text = await file.text()

      // Prevent pure binary XLSX from being parsed as text causing silent failures
      if (file.name.toLowerCase().endsWith('.xlsx') && text.startsWith('PK')) {
        throw new Error(
          'Arquivos XLSX nativos não são suportados diretamente. Por favor, salve sua planilha como "CSV UTF-8 (Delimitado por vírgulas)" e tente novamente.',
        )
      }

      const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
      if (lines.length < 2) {
        throw new Error('O arquivo está vazio ou não possui registros de dados além do cabeçalho.')
      }

      // Auto-detect separator
      const headerLine = lines[0]
      const sep = headerLine.includes(';') ? ';' : headerLine.includes('\t') ? '\t' : ','

      const normalize = (s: string) =>
        s
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .toLowerCase()
          .trim()

      const headers = parseCSVLine(headerLine, sep).map(normalize)

      const getIdx = (possibilities: string[]) =>
        headers.findIndex((h) => possibilities.some((p) => h === p || h.includes(p)))

      // Explicit mapping to requested columns
      const idxMat = getIdx(['matricula', 'mat'])
      const idxName = getIdx(['nome', 'colaborador'])
      const idxAdmissao = getIdx(['admissao', 'data admissao', 'data de admissao'])
      const idxSalario = getIdx(['salario', 'valor', 'remuneracao', 'salario base'])
      const idxDeptCode = getIdx(['cod dpto', 'codigo dpto', 'codigo', 'cod departamento', 'cc'])
      const idxDeptDesc = getIdx([
        'descricao dpto',
        'departamento',
        'descricao',
        'setor',
        'nome dpto',
      ])
      const idxCpf = getIdx(['cpf'])

      if (idxMat === -1 && idxName === -1) {
        throw new Error(
          'As colunas obrigatórias "Nome" ou "Matrícula" não foram encontradas. Verifique o cabeçalho do arquivo.',
        )
      }

      const newEmployees: any[] = []
      const summary: any[] = []

      // Wrap loop to catch exact row errors
      for (let i = 1; i < lines.length; i++) {
        try {
          const row = parseCSVLine(lines[i], sep)
          if (row.length < 2 && row.join('').trim() === '') continue // Skip empty rows

          const matricula =
            idxMat >= 0 && row[idxMat]
              ? row[idxMat].trim()
              : `M${Math.floor(Math.random() * 90000) + 10000}`
          const name = idxName >= 0 && row[idxName] ? row[idxName].trim() : 'Sem Nome'
          const deptCode = idxDeptCode >= 0 && row[idxDeptCode] ? row[idxDeptCode].trim() : ''
          const department =
            idxDeptDesc >= 0 && row[idxDeptDesc] ? row[idxDeptDesc].trim() : 'Geral'
          const cpf = idxCpf >= 0 && row[idxCpf] ? row[idxCpf].trim() : ''

          // Date processing (Admissão)
          let hireDate = idxAdmissao >= 0 && row[idxAdmissao] ? row[idxAdmissao].trim() : ''
          if (hireDate.includes('/')) {
            const p = hireDate.split('/')
            if (p.length === 3)
              hireDate = `${p[2]}-${p[1].padStart(2, '0')}-${p[0].padStart(2, '0')}`
          } else if (hireDate.length === 8 && !hireDate.includes('-')) {
            hireDate = `${hireDate.slice(4, 8)}-${hireDate.slice(2, 4)}-${hireDate.slice(0, 2)}`
          }

          // Currency processing (Salário)
          let salaryStr = idxSalario >= 0 && row[idxSalario] ? String(row[idxSalario]).trim() : '0'
          salaryStr = salaryStr.replace(/[R$\s]/gi, '')
          let salary = 0
          if (salaryStr) {
            if (salaryStr.includes(',') && salaryStr.includes('.')) {
              // Format: 1.500,00
              salary = parseFloat(salaryStr.replace(/\./g, '').replace(',', '.')) || 0
            } else if (salaryStr.includes(',')) {
              // Format: 1500,00
              salary = parseFloat(salaryStr.replace(',', '.')) || 0
            } else {
              // Format: 1500.00 or 1500
              salary = parseFloat(salaryStr) || 0
            }
          }

          newEmployees.push({
            name,
            matricula,
            cpf,
            salary,
            deptCode,
            department,
            hireDate,
            role: 'Importado',
            status: 'Ativo',
            gender: Math.random() > 0.5 ? 'male' : 'female',
            avatarSeed: Math.floor(Math.random() * 100).toString(),
          })

          summary.push({ matricula, name, department })
        } catch (rowErr: any) {
          throw new Error(
            `Falha ao processar a linha ${i + 1}: ${rowErr.message || 'Erro de formato'}. Verifique os dados fornecidos nesta linha.`,
          )
        }
      }

      setProgress(60)
      addEmployees(newEmployees)

      let p = 60
      const interval = setInterval(() => {
        p += 15
        setProgress(p)
        if (p >= 100) {
          clearInterval(interval)
          setStatus('success')
          toast({
            title: 'Importação Concluída',
            description: `${newEmployees.length} colaboradores processados com sucesso.`,
          })
          setTimeout(() => {
            setIsOpen(false)
            setFile(null)
            setStatus('idle')
            if (onImportComplete) onImportComplete(summary)
          }, 1000)
        }
      }, 200)
    } catch (e: any) {
      console.error(e)
      setStatus('error')
      setErrorMsg(e.message || 'Erro desconhecido ao processar o arquivo.')
      toast({
        title: 'Erro de Importação',
        description: 'Não foi possível concluir a importação do arquivo.',
        variant: 'destructive',
      })
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || <Button variant="outline">Importar</Button>}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importar Colaboradores</DialogTitle>
          <DialogDescription>
            Faça upload de uma planilha para importar os registros. Colunas esperadas: Matrícula,
            Nome, Admissão, Salário, Cód Dpto, Descrição Dpto, CPF.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {!file ? (
            <div
              className={cn(
                'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
                isDragging ? 'border-primary bg-primary/5' : 'border-border',
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".csv,.tsv,.xlsx"
                onChange={handleFileChange}
              />
              <UploadCloud className="mx-auto h-8 w-8 text-muted-foreground mb-4" />
              <p className="text-sm font-medium">Clique ou arraste o arquivo aqui</p>
              <p className="text-xs text-muted-foreground mt-2">Recomendado: CSV (UTF-8)</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="flex items-center gap-4">
                  <File className="h-6 w-6 text-primary" />
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                  </div>
                  {status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                </div>
                {(status === 'processing' || status === 'uploading') && (
                  <Progress value={progress} className="h-2 mt-4" />
                )}
              </div>
              {status === 'error' && errorMsg && (
                <Alert variant="destructive" className="animate-fade-in">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{errorMsg}</AlertDescription>
                </Alert>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => {
              setIsOpen(false)
              setFile(null)
              setStatus('idle')
              setErrorMsg(null)
            }}
            disabled={status === 'processing'}
          >
            Cancelar
          </Button>
          <Button
            onClick={processFile}
            disabled={!file || status === 'processing' || status === 'success'}
          >
            {status === 'error' ? 'Tentar Novamente' : 'Processar Planilha'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
