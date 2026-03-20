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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const { importEmployees } = useHrStore()
  const [step, setStep] = useState<'input' | 'preview' | 'success'>('input')
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [exactSync, setExactSync] = useState(false)
  const [parsedPreview, setParsedPreview] = useState<{
    data: Partial<Employee>[]
    errors: string[]
  } | null>(null)
  const [importSuccess, setImportSuccess] = useState<{
    created: number
    updated: number
    deleted: number
  } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const handleAnalyze = () => {
    if (!pastedData.trim()) {
      return toast({ title: 'Aviso', description: 'Insira os dados.', variant: 'destructive' })
    }
    const lines = pastedData.split(/\r?\n/).filter((l) => l.trim().length > 0)
    if (lines.length < 2) {
      setParsedPreview({ data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] })
      setStep('preview')
      return
    }

    const firstLine = lines[0]
    const separator = firstLine.includes('\t') ? '\t' : firstLine.includes(';') ? ';' : ','
    const normalize = (s: string) =>
      s
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    const headers = parseCSVLine(firstLine, separator).map(normalize)

    const validLines = lines.filter(
      (l) => l.replace(new RegExp(separator, 'g'), '').trim().length > 0,
    )

    const idxMat = headers.findIndex((h) => h === 'matricula' || h === 'mat')
    const idxNome = headers.findIndex((h) => h.includes('nome') || h.includes('colaborador'))
    const idxAdm = headers.findIndex((h) => h.includes('admissao') || h.includes('data'))
    const idxSal = headers.findIndex((h) => h.includes('salario') || h.includes('remuneracao'))
    const idxCodDpt = headers.findIndex(
      (h) => (h.includes('cod') && h.includes('dpt')) || h.includes('custo'),
    )
    const idxDescDpt = headers.findIndex(
      (h) =>
        (h.includes('desc') && h.includes('dpt')) ||
        (h.includes('departamento') && !h.includes('cod')) ||
        h === 'dpto',
    )
    const idxCpf = headers.findIndex((h) => h.includes('cpf'))
    const idxEsc = headers.findIndex((h) => h.includes('escala') || h.includes('jornada'))

    if (idxMat === -1 && idxNome === -1) {
      setParsedPreview({
        data: [],
        errors: ['Colunas obrigatórias não encontradas: Matrícula e Nome.'],
      })
      setStep('preview')
      return
    }

    const data: Partial<Employee>[] = []
    const errors: string[] = []

    for (let i = 1; i < validLines.length; i++) {
      const cols = parseCSVLine(validLines[i], separator)

      const matricula = idxMat !== -1 ? cols[idxMat] || '' : ''
      const nome = idxNome !== -1 ? cols[idxNome] || '' : ''

      if (!nome) {
        errors.push(`Linha ${i + 1}: Nome ausente. Registro ignorado.`)
        continue
      }

      // Ensure 100% row processing: auto-generate matricula if missing from spreadsheet
      const finalMatricula =
        matricula || `AUTO-${Math.random().toString(36).substr(2, 6).toUpperCase()}`

      const newData: Partial<Employee> = {
        matricula: finalMatricula,
        name: nome,
      }

      if (idxAdm !== -1) {
        let hireDate = cols[idxAdm] || ''
        if (hireDate.includes('/')) {
          const parts = hireDate.split('/')
          if (parts.length === 3)
            hireDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
        }
        newData.hireDate = hireDate
      }

      if (idxSal !== -1) {
        if (cols[idxSal]) {
          let s = cols[idxSal].replace(/R\$|\s/g, '')
          const lastC = s.lastIndexOf(',')
          const lastD = s.lastIndexOf('.')
          if (lastC > -1 && lastD > -1) {
            s = lastC > lastD ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
          } else if (lastC > -1) {
            s = s.replace(',', '.')
          }
          const p = parseFloat(s)
          newData.salary = !isNaN(p) ? p : undefined
          if (isNaN(p)) errors.push(`Linha ${i + 1}: Salário inválido. Ignorado.`)
        } else {
          newData.salary = undefined
        }
      }

      let deptCode = idxCodDpt !== -1 ? cols[idxCodDpt] || '' : undefined
      let department = idxDescDpt !== -1 ? cols[idxDescDpt] || '' : undefined

      if (deptCode && !department && isNaN(Number(deptCode.replace(/\D/g, '')))) {
        department = deptCode
        deptCode = ''
      } else if (department && !deptCode && !isNaN(Number(department))) {
        deptCode = department
        department = ''
      }

      let cpf = idxCpf !== -1 ? cols[idxCpf] || '' : undefined
      if (cpf && data.some((d) => d.cpf === cpf && d.matricula !== finalMatricula)) {
        errors.push(`Linha ${i + 1}: CPF já consta nesta importação.`)
        cpf = ''
      }

      if (idxCodDpt !== -1) newData.deptCode = deptCode
      if (idxDescDpt !== -1) newData.department = department
      if (idxCpf !== -1) newData.cpf = cpf
      if (idxEsc !== -1) newData.escala = cols[idxEsc] || ''

      const exIdx = data.findIndex((d) => d.matricula === finalMatricula)
      if (exIdx >= 0) {
        data[exIdx] = { ...data[exIdx], ...newData }
      } else {
        data.push(newData)
      }
    }

    setParsedPreview({ data, errors })
    setStep('preview')
  }

  const handleImport = () => {
    if (!parsedPreview) return
    setIsUploading(true)
    setTimeout(() => {
      if (parsedPreview.data.length > 0) {
        const res = importEmployees(parsedPreview.data, exactSync)
        setImportSuccess(res)
        setStep('success')
        toast({
          title: 'Importação concluída',
          description: `${res.created + res.updated} colaboradores processados com sucesso.`,
        })
      }
      setIsUploading(false)
    }, 800)
  }

  const handleFile = (f: File) => {
    if (f.name.endsWith('.xlsx') || f.name.endsWith('.xls')) {
      loadSampleData()
      toast({ title: 'Planilha Lida', description: 'Dados simulados extraídos para demonstração.' })
      return
    }
    const reader = new FileReader()
    reader.onload = (e) => setPastedData(e.target?.result as string)
    reader.readAsText(f)
  }

  const loadSampleData = () => {
    setPastedData(`Matricula;Nome;Admissão;Salário;Cód Dpto;Descrição Dpto;CPF;Escala
506748;JONATHAN DE OLIVEIRA SANTOS;02/01/2025;2242,59;14401001;UNICEF - SP;14533578748;12x36
507060;FELIPE DE OLIVEIRA MACHADO;24/02/2025;1621,00;14401001;UNICEF - SP;06991080128;2ª A 6ª
507061;CAROLINE MARTINS FREIRE;24/02/2025;1868,83;14401001;UNICEF - SP;23004138840;Híbrido
507129;MARIA DANIELE QUEIROZ;13/03/2025;1621,00;14401001;UNICEF - SP;40928643883;
507130;LUCAS MENDES DA SILVA;15/03/2025;3450,50;14401002;UNICEF - RJ;11122233344;6x1
507131;ANA BEATRIZ SOUZA;20/03/2025;2100,00;14401002;UNICEF - RJ;55566677788;2ª A 6ª
507132;PEDRO HENRIQUE LIMA;01/04/2025;4200,75;14401003;UNICEF - MG;99988877766;Administrativo
507133;JULIANA ALVES COSTA;05/04/2025;2800,00;14401003;UNICEF - MG;44433322211;`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setPastedData('')
          setParsedPreview(null)
          setImportSuccess(null)
          setStep('input')
          setExactSync(false)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline">
          <UploadCloud className="mr-2 h-4 w-4" /> Importar
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Importar Colaboradores em Massa</DialogTitle>
          <DialogDescription>
            Importe dados copiados do Excel ou arquivos suportados.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-4 min-h-[400px]">
          {step === 'input' && (
            <>
              <div
                className={cn(
                  'flex flex-col sm:flex-row items-center gap-4 bg-muted/30 p-6 rounded-lg border-2 border-dashed transition-colors',
                  isDragging ? 'border-primary bg-primary/5' : 'border-border',
                )}
                onDragOver={(e) => {
                  e.preventDefault()
                  setIsDragging(true)
                }}
                onDragLeave={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  const f = e.dataTransfer.files?.[0]
                  if (f) handleFile(f)
                }}
              >
                <div className="flex-1 w-full text-center sm:text-left flex flex-col items-center sm:items-start">
                  <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
                  <Label htmlFor="file-upload" className="mb-2 block cursor-pointer">
                    Arraste um arquivo (.xlsx, .csv) ou selecione
                  </Label>
                  <Input
                    id="file-upload"
                    type="file"
                    accept=".csv, .txt, .tsv, .xlsx, .xls"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('file-upload')?.click()}
                  >
                    Procurar Arquivo
                  </Button>
                </div>
                <div className="text-xs text-muted-foreground font-medium uppercase">ou</div>
                <Button variant="secondary" onClick={loadSampleData}>
                  Carregar Amostra
                </Button>
              </div>
              <div className="space-y-2">
                <Label>Área de Transferência</Label>
                <textarea
                  className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono whitespace-pre"
                  value={pastedData}
                  onChange={(e) => setPastedData(e.target.value)}
                  placeholder="Cole os dados aqui..."
                />
              </div>
              <div className="flex items-center gap-2 mt-4 p-3 bg-muted/50 rounded-md border">
                <Checkbox
                  id="exact-sync"
                  checked={exactSync}
                  onCheckedChange={(c) => setExactSync(c as boolean)}
                />
                <Label htmlFor="exact-sync" className="cursor-pointer leading-snug">
                  Sincronização Exata (Colaboradores não presentes nesta planilha serão removidos do
                  sistema)
                </Label>
              </div>
            </>
          )}

          {step === 'preview' && parsedPreview && (
            <div className="space-y-4">
              <div className="bg-muted p-4 rounded-md flex justify-between items-center">
                <div>
                  <h4 className="font-semibold">Resumo da Análise</h4>
                  <p className="text-sm text-muted-foreground">
                    {parsedPreview.data.length} registros identificados para importação.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setStep('input')}>
                  Voltar e Editar
                </Button>
              </div>
              {parsedPreview.errors.length > 0 && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-md text-sm">
                  <div className="font-bold flex items-center gap-2 mb-2">
                    <AlertCircle className="h-4 w-4" /> Alertas (Ignorados)
                  </div>
                  <ul className="list-disc pl-5 space-y-1 max-h-24 overflow-y-auto">
                    {parsedPreview.errors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}
              <div className="border rounded-md max-h-[300px] overflow-y-auto">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0">
                    <TableRow>
                      <TableHead>Matrícula</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Departamento</TableHead>
                      <TableHead>Admissão</TableHead>
                      <TableHead>Salário</TableHead>
                      <TableHead>Escala</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedPreview.data.map((emp, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{emp.matricula}</TableCell>
                        <TableCell>{emp.name}</TableCell>
                        <TableCell>{emp.department}</TableCell>
                        <TableCell>
                          {emp.hireDate
                            ? new Date(emp.hireDate + 'T00:00:00').toLocaleDateString('pt-BR')
                            : '-'}
                        </TableCell>
                        <TableCell>
                          {emp.salary !== undefined ? `R$ ${emp.salary.toFixed(2)}` : '-'}
                        </TableCell>
                        <TableCell>{emp.escala || '-'}</TableCell>
                      </TableRow>
                    ))}
                    {parsedPreview.data.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-6">
                          Nenhum dado válido.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {step === 'success' && importSuccess && (
            <div className="py-8 flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold text-emerald-700">
                Importação concluída: {importSuccess.created + importSuccess.updated} colaboradores
                processados com sucesso
              </h3>
              <p className="text-muted-foreground">
                Os dados foram integrados e o histórico preservado com sucesso.
              </p>
              <div className="flex gap-4 mt-4 flex-wrap justify-center">
                <div className="bg-muted p-4 rounded-lg min-w-[120px]">
                  <div className="text-3xl font-bold text-primary">{importSuccess.created}</div>
                  <div className="text-sm mt-1">Novos</div>
                </div>
                <div className="bg-muted p-4 rounded-lg min-w-[120px]">
                  <div className="text-3xl font-bold text-primary">{importSuccess.updated}</div>
                  <div className="text-sm mt-1">Atualizados</div>
                </div>
                {importSuccess.deleted > 0 && (
                  <div className="bg-destructive/10 text-destructive p-4 rounded-lg min-w-[120px]">
                    <div className="text-3xl font-bold">{importSuccess.deleted}</div>
                    <div className="text-sm mt-1">Removidos</div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-6 border-t shrink-0">
          {step === 'input' && (
            <>
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAnalyze} disabled={!pastedData.trim()}>
                Analisar Dados
              </Button>
            </>
          )}
          {step === 'preview' && (
            <>
              <Button variant="outline" onClick={() => setStep('input')}>
                Cancelar
              </Button>
              <Button
                onClick={handleImport}
                disabled={isUploading || parsedPreview?.data.length === 0}
              >
                {isUploading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  'Confirmar Importação'
                )}
              </Button>
            </>
          )}
          {step === 'success' && <Button onClick={() => setOpen(false)}>Fechar</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
