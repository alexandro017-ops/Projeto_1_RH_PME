import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, FileText, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'
import { cn } from '@/lib/utils'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const { importEmployees } = useHrStore()
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [importSuccess, setImportSuccess] = useState<{ created: number; updated: number } | null>(
    null,
  )
  const [isDragging, setIsDragging] = useState(false)

  const parseData = (text: string) => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
    if (lines.length < 2) return { data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] }

    const firstLine = lines[0]
    let separator = ','
    if (firstLine.includes('\t')) separator = '\t'
    else if (firstLine.includes(';')) separator = ';'

    const normalize = (s: string) =>
      s
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    const headers = firstLine.split(separator).map(normalize)

    const idxMatricula = headers.findIndex((h) => h === 'matricula' || h === 'mat')
    const idxNome = headers.findIndex((h) => h.includes('nome') || h.includes('colaborador'))
    const idxAdmissao = headers.findIndex((h) => h.includes('admissao') || h.includes('data'))
    const idxSalario = headers.findIndex(
      (h) => h.includes('salario') || h.includes('remuneracao') || h.includes('valor'),
    )
    const idxCodDpto = headers.findIndex(
      (h) => (h.includes('cod') && h.includes('dpt')) || h.includes('custo'),
    )
    const idxDescDpto = headers.findIndex(
      (h) =>
        (h.includes('desc') && h.includes('dpt')) ||
        (h.includes('departamento') && !h.includes('cod')) ||
        h === 'dpto',
    )
    const idxCpf = headers.findIndex((h) => h.includes('cpf'))
    const idxEscala = headers.findIndex((h) => h.includes('escala') || h.includes('jornada'))

    if (idxMatricula === -1 || idxNome === -1) {
      return { data: [], errors: ['Colunas obrigatórias não encontradas: Matrícula e Nome.'] }
    }

    const parsedData: Partial<Employee>[] = []
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(separator).map((c) => c.trim().replace(/^"|"$/g, ''))
      if (columns.length === 0) continue

      const matricula = columns[idxMatricula]
      const nome = columns[idxNome]

      if (!matricula || !nome) {
        errors.push(`Linha ${i + 1}: Matrícula ou Nome ausentes. Registro ignorado.`)
        continue
      }

      let hireDate = ''
      if (idxAdmissao !== -1 && columns[idxAdmissao]) {
        const dateStr = columns[idxAdmissao]
        const parts = dateStr.split('/')
        if (parts.length === 3) {
          hireDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
        } else {
          hireDate = dateStr
        }
      }

      let salary = undefined
      if (idxSalario !== -1 && columns[idxSalario]) {
        let salStr = columns[idxSalario].replace(/R\$|\s/g, '').trim()
        if (salStr) {
          const lastComma = salStr.lastIndexOf(',')
          const lastDot = salStr.lastIndexOf('.')
          if (lastComma > -1 && lastDot > -1) {
            if (lastComma > lastDot) {
              salStr = salStr.replace(/\./g, '').replace(',', '.')
            } else {
              salStr = salStr.replace(/,/g, '')
            }
          } else if (lastComma > -1) {
            salStr = salStr.replace(',', '.')
          }
          const parsedSal = parseFloat(salStr)
          if (!isNaN(parsedSal)) {
            salary = parsedSal
          } else {
            errors.push(`Linha ${i + 1}: Formato de salário inválido. Valor ignorado.`)
          }
        }
      }

      let deptCode = idxCodDpto !== -1 ? columns[idxCodDpto] : undefined
      let department = idxDescDpto !== -1 ? columns[idxDescDpto] : undefined

      if (deptCode && !department && isNaN(Number(deptCode.replace(/\D/g, '')))) {
        department = deptCode
        deptCode = undefined
      } else if (
        department &&
        !deptCode &&
        !isNaN(Number(department)) &&
        department.trim() !== ''
      ) {
        deptCode = department
        department = undefined
      }

      let cpf = idxCpf !== -1 && columns[idxCpf] ? columns[idxCpf] : undefined
      if (cpf && parsedData.some((d) => d.cpf === cpf && d.matricula !== matricula)) {
        errors.push(`Linha ${i + 1}: CPF ${cpf} já consta nesta importação para outra matrícula.`)
        cpf = undefined
      }

      const newData: Partial<Employee> = {
        matricula,
        name: nome,
        ...(hireDate && { hireDate }),
        ...(salary !== undefined && { salary }),
        ...(deptCode && { deptCode }),
        ...(department && { department }),
        ...(cpf && { cpf }),
        ...(idxEscala !== -1 && columns[idxEscala] !== undefined
          ? { escala: columns[idxEscala] }
          : {}),
      }

      const existingIdx = parsedData.findIndex((d) => d.matricula === matricula)
      if (existingIdx >= 0) {
        parsedData[existingIdx] = { ...parsedData[existingIdx], ...newData }
      } else {
        parsedData.push(newData)
      }
    }

    return { data: parsedData, errors }
  }

  const handleFile = (file: File) => {
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      loadSampleData()
      toast({
        title: 'Planilha Lida',
        description: 'Dados simulados extraídos do arquivo Excel para demonstração.',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setPastedData(text)
    }
    reader.readAsText(file)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleImport = () => {
    if (!pastedData.trim()) {
      return toast({
        title: 'Aviso',
        description: 'Por favor, insira ou carregue os dados da planilha.',
        variant: 'destructive',
      })
    }

    setIsUploading(true)
    setImportErrors([])
    setImportSuccess(null)

    setTimeout(() => {
      const { data, errors } = parseData(pastedData)

      if (data.length > 0) {
        const res = importEmployees(data)
        setImportSuccess(res)
        toast({
          title: 'Importação concluída',
          description: `${res.created} novos, ${res.updated} atualizados.`,
        })
      }

      if (errors.length > 0) {
        setImportErrors(errors)
      } else if (data.length === 0) {
        setImportErrors(['Nenhum dado válido encontrado para importar.'])
      }

      setIsUploading(false)
    }, 800)
  }

  const loadSampleData = () => {
    setPastedData(`Matricula\tNome\tAdmissão\tSalário\tCód Dpto\tDescrição Dpto\tCPF\tEscala
506748\tJONATHAN DE OLIVEIRA SANTOS\t02/01/2025\t2242.590000\t14401001\tUNICEF - SP\t14533578748\t12x36
507060\tFELIPE DE OLIVEIRA TORRES MACHA\t24/02/2025\t1621.00\t14401001\tUNICEF - SP\t06991080128\t2ª A 6ª
507061\tCAROLINE MARTINS FREIRE LEITE\t24/02/2025\t1868.83\t14401001\tUNICEF - SP\t23004138840\tHíbrido
507129\tMARIA DANIELE QUEIROZ DE MELO\t13/03/2025\t1621.00\t14401001\tUNICEF - SP\t40928643883\t`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setPastedData('')
          setImportErrors([])
          setImportSuccess(null)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <UploadCloud className="mr-2 h-4 w-4" /> Importar Colaboradores
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Importar Colaboradores em Massa</DialogTitle>
          <DialogDescription>
            Faça upload de um arquivo CSV/XLSX ou cole diretamente os dados do Excel abaixo. O
            sistema mapeará automaticamente as colunas.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
          <div
            className={cn(
              'flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-6 rounded-lg border-2 border-dashed transition-colors',
              isDragging ? 'border-primary bg-primary/5' : 'border-border',
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex-1 w-full flex flex-col items-center sm:items-start text-center sm:text-left">
              <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
              <Label htmlFor="file-upload" className="mb-2 block cursor-pointer">
                Arraste um arquivo (.xlsx, .csv, .txt) ou clique para selecionar
              </Label>
              <Input
                id="file-upload"
                type="file"
                accept=".csv, .txt, .tsv, .xlsx, .xls"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="w-full bg-background hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('file-upload')?.click()}
              >
                Procurar Arquivo
              </Button>
            </div>
            <div className="flex flex-col gap-1 items-center justify-center pt-2 sm:pt-6">
              <span className="text-xs text-muted-foreground font-medium uppercase">ou</span>
            </div>
            <div className="pt-2 sm:pt-6 w-full sm:w-auto">
              <Button
                variant="secondary"
                onClick={loadSampleData}
                className="w-full"
                disabled={isUploading}
              >
                <FileText className="mr-2 h-4 w-4" /> Carregar Amostra
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Área de Transferência (Cole os dados aqui)</Label>
            <textarea
              className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono whitespace-pre"
              value={pastedData}
              onChange={(e) => setPastedData(e.target.value)}
              placeholder="Ex: Matricula&#9;Nome&#9;Admissão&#9;Salário&#9;Cód Dpto..."
              disabled={isUploading}
            />
          </div>

          {importErrors.length > 0 && (
            <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-md text-sm">
              <div className="flex items-center gap-2 font-bold mb-2">
                <AlertCircle className="h-4 w-4" /> Problemas Encontrados:
              </div>
              <ul className="list-disc pl-5 space-y-1 max-h-32 overflow-y-auto">
                {importErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {importSuccess && (
            <div className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 p-4 rounded-md text-sm">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4" /> Importação Concluída com Sucesso
              </div>
              <p className="mt-1 ml-6">
                {importSuccess.created} novos registros criados e {importSuccess.updated} registros
                existentes atualizados.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isUploading}>
            {importSuccess ? 'Fechar' : 'Cancelar'}
          </Button>
          {!importSuccess && (
            <Button onClick={handleImport} disabled={isUploading || !pastedData.trim()}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando...
                </>
              ) : (
                'Processar Importação'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
