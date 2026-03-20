import { useState, useEffect, useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import {
  UploadCloud,
  Loader2,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Calculator,
  Calendar,
} from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { FrequencyRecord } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'

interface DailyRecord {
  id: string
  matricula: string
  nome: string
  departamento: string
  dia: string
  horas: string
  faltas: string
  atestados: string
  batidas: string
  motivos: string
  _edited?: boolean
}

const EditableCell = ({
  value = '',
  onChange,
  className,
}: {
  value: string
  onChange: (val: string) => void
  className?: string
}) => {
  const [localValue, setLocalValue] = useState(value)
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) setLocalValue(value)
  }, [value, isFocused])

  const handleBlur = () => {
    setIsFocused(false)
    if (localValue !== value) onChange(localValue)
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') e.currentTarget.blur()
  }

  return (
    <Input
      value={localValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        'h-9 text-xs border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-2 py-1 rounded-sm bg-transparent focus:relative focus:z-10',
        className,
      )}
    />
  )
}

export function FrequencyImportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { toast } = useToast()
  const { employees, customerRules, importFrequencies } = useHrStore()

  const [step, setStep] = useState<'input' | 'processing' | 'preview' | 'success'>('input')
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [isDragging, setIsDragging] = useState(false)

  const [rawData, setRawData] = useState<DailyRecord[]>([])
  const [parseErrors, setParseErrors] = useState<string[]>([])
  const [importSuccess, setImportSuccess] = useState<{ created: number; updated: number } | null>(
    null,
  )

  const parseTimeOrNumber = (val: string) => {
    if (!val || val.toLowerCase() === 'não') return 0
    if (val.toLowerCase() === 'sim') return 1
    if (val.includes(':')) {
      const [h, m] = val.split(':').map(Number)
      return (h || 0) + (m || 0) / 60
    }
    return parseFloat(val.replace(',', '.')) || 0
  }

  const handleAnalyze = () => {
    if (!pastedData.trim()) {
      return toast({
        title: 'Aviso',
        description: 'Por favor, insira os dados do espelho de ponto.',
        variant: 'destructive',
      })
    }

    setStep('processing')

    setTimeout(() => {
      const lines = pastedData.split(/\r?\n/).filter((l) => l.trim().length > 0)
      if (lines.length < 2) {
        setParseErrors(['Dados insuficientes ou sem cabeçalho.'])
        setRawData([])
        setStep('preview')
        return
      }

      const firstLine = lines[0]
      let separator = ','
      if (firstLine.includes('\t')) separator = '\t'
      else if (firstLine.includes(';')) separator = ';'

      const headers = parseCSVLine(firstLine, separator).map((h) =>
        h
          .trim()
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, ''),
      )

      const idxMatricula = headers.findIndex((h) => h.includes('matricula') || h === 'matr')
      const idxNome = headers.findIndex((h) => h.includes('nome') || h.includes('funcionario'))
      const idxDepto = headers.findIndex((h) => h.includes('departamento') || h.includes('setor'))
      const idxDia = headers.findIndex((h) => h.includes('dia') || h.includes('data'))
      const idxHoras = headers.findIndex(
        (h) => h.includes('horas trabalhadas') || h.includes('horas'),
      )
      const idxFaltas = headers.findIndex((h) => h.includes('falta'))
      const idxAtestados = headers.findIndex(
        (h) => h.includes('atestado') || h.includes('afastamento'),
      )
      const idxBatidas = headers.findIndex((h) => h.includes('batida') || h.includes('marcacao'))
      const idxMotivos = headers.findIndex((h) => h.includes('motivo'))

      if (idxMatricula === -1) {
        setParseErrors(['A coluna "Matrícula" é obrigatória.'])
        setRawData([])
        setStep('preview')
        return
      }

      const data: DailyRecord[] = []
      const errors: string[] = []

      for (let i = 1; i < lines.length; i++) {
        const columns = parseCSVLine(lines[i], separator)
        if (columns.length < 2) continue

        const matricula = columns[idxMatricula]?.trim()
        if (!matricula) continue

        data.push({
          id: Math.random().toString(36).substr(2, 9),
          matricula,
          nome: idxNome !== -1 ? columns[idxNome]?.trim() : '',
          departamento: idxDepto !== -1 ? columns[idxDepto]?.trim() : '',
          dia: idxDia !== -1 ? columns[idxDia]?.trim() : '',
          horas: idxHoras !== -1 ? columns[idxHoras]?.trim() : '0',
          faltas: idxFaltas !== -1 ? columns[idxFaltas]?.trim() : '0',
          atestados: idxAtestados !== -1 ? columns[idxAtestados]?.trim() : '0',
          batidas: idxBatidas !== -1 ? columns[idxBatidas]?.trim() : '',
          motivos: idxMotivos !== -1 ? columns[idxMotivos]?.trim() : '',
        })
      }

      setRawData(data)
      setParseErrors(errors)
      setStep('preview')
    }, 500)
  }

  const normalizeDateStr = (d: string) => {
    if (!d) return ''
    const cleanStr = d.split(' ')[0]
    if (cleanStr.includes('/')) {
      const parts = cleanStr.split('/')
      if (parts.length >= 3)
        return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
    }
    const parsed = new Date(cleanStr)
    if (!isNaN(parsed.getTime())) {
      return parsed.toISOString().split('T')[0]
    }
    return cleanStr
  }

  const summaryData = useMemo(() => {
    const map = new Map<string, any>()

    rawData.forEach((row) => {
      if (!map.has(row.matricula)) {
        map.set(row.matricula, {
          matricula: row.matricula,
          nome: row.nome,
          departamento: row.departamento,
          worked: 0,
          faltas: 0,
          atestados: 0,
          abonos: 0,
          minDate: null,
          maxDate: null,
          workedDates: [] as string[],
          absenceDates: [] as string[],
          medicalCertificateDates: [] as string[],
          abonoDates: [] as string[],
        })
      }
      const s = map.get(row.matricula)

      const hr = parseTimeOrNumber(row.horas)
      const f = parseTimeOrNumber(row.faltas)
      const a = parseTimeOrNumber(row.atestados)
      const motivos = (row.motivos || '').toLowerCase()

      const isAbono = motivos.includes('abono')
      const isMedical = a > 0 || motivos.includes('atestado') || motivos.includes('médico')
      const isAbsence = (f > 0 || motivos.includes('falta')) && !isAbono && !isMedical
      const isWorked = (hr > 0 || row.batidas.length > 3) && !isAbsence && !isMedical && !isAbono

      const normDate = normalizeDateStr(row.dia)

      if (normDate) {
        if (!s.minDate || normDate < s.minDate) s.minDate = normDate
        if (!s.maxDate || normDate > s.maxDate) s.maxDate = normDate
      }

      if (isWorked) {
        s.worked++
        if (normDate && !s.workedDates.includes(normDate)) s.workedDates.push(normDate)
      }
      if (isAbsence) {
        s.faltas++
        if (normDate && !s.absenceDates.includes(normDate)) s.absenceDates.push(normDate)
      }
      if (isMedical) {
        s.atestados++
        if (normDate && !s.medicalCertificateDates.includes(normDate)) {
          s.medicalCertificateDates.push(normDate)
        }
      }
      if (isAbono) {
        s.abonos++
        if (normDate && !s.abonoDates.includes(normDate)) {
          s.abonoDates.push(normDate)
        }
      }
    })

    return Array.from(map.values()).map((s) => {
      const emp = employees.find((e) => e.matricula === s.matricula)
      let deptCode = emp?.deptCode
      let deptName = s.departamento || emp?.department

      // Try to parse code from department string if format is "code - name"
      if (!deptCode && s.departamento) {
        const parts = s.departamento.split('-').map((p: string) => p.trim())
        if (parts.length > 1 && !isNaN(Number(parts[0]))) {
          deptCode = parts[0]
          deptName = parts.slice(1).join(' - ')
        }
      }

      const rule = customerRules.find(
        (r) => r['Nº DEPARTAMENTO'] === deptCode || r['NOME'] === deptName,
      )

      const expectedDays = rule?.vrDias || 22
      const vrValue = emp?.vrDiario || rule?.vrValorDiario || 45.0
      const vtValue = emp?.vtDiario || rule?.vtValorDiario || 18.5

      const diff = s.worked - expectedDays

      s.workedDates.sort()
      s.absenceDates.sort()
      s.medicalCertificateDates.sort()
      s.abonoDates.sort()

      return {
        ...s,
        empId: emp?.id,
        deptCode,
        deptName,
        periodo:
          rule?.periodoPontoInicio && rule?.periodoPontoFim
            ? `Dia ${rule.periodoPontoInicio} a ${rule.periodoPontoFim}`
            : 'Padrão (Mês)',
        expectedDays,
        devVR: diff < 0 ? Math.abs(diff) * vrValue : 0,
        reembVR: diff > 0 ? diff * vrValue : 0,
        devVT: diff < 0 ? Math.abs(diff) * vtValue : 0,
        reembVT: diff > 0 ? diff * vtValue : 0,
      }
    })
  }, [rawData, employees, customerRules])

  const handleImport = () => {
    setIsUploading(true)

    setTimeout(() => {
      const finalFrequencies: Partial<FrequencyRecord>[] = summaryData
        .filter((s) => s.empId)
        .map((s) => {
          let reason = 'Trabalho Regular'
          if (s.faltas > 0 || s.atestados > 0 || s.abonos > 0) {
            reason = `Ponto Importado (Faltas: ${s.faltas}, Atestados: ${s.atestados}, Abonos: ${s.abonos})`
          }

          return {
            employeeId: s.empId,
            matricula: s.matricula,
            departmentCode: s.deptCode,
            departmentName: s.deptName,
            startDate: s.minDate || new Date().toISOString().split('T')[0],
            endDate: s.maxDate || new Date().toISOString().split('T')[0],
            daysWorked: s.worked,
            workedDates: s.workedDates,
            absenceDates: s.absenceDates,
            medicalCertificateDates: s.medicalCertificateDates,
            abonoDates: s.abonoDates,
            reason,
            status: 'Aprovado',
          }
        })

      if (finalFrequencies.length > 0) {
        const res = importFrequencies(finalFrequencies)
        setImportSuccess(res)
      } else {
        setParseErrors(['Nenhum colaborador correspondente encontrado no sistema.'])
      }

      setStep('success')
      setIsUploading(false)
    }, 800)
  }

  const handleFile = async (f: File) => {
    setPastedData('')
    setStep('input')

    if (f.name.endsWith('.xlsx') || f.name.endsWith('.xls')) {
      setIsUploading(true)
      try {
        const loadXLSX = () =>
          new Promise<any>((resolve, reject) => {
            if ((window as any).XLSX) return resolve((window as any).XLSX)
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
            script.onload = () => resolve((window as any).XLSX)
            script.onerror = reject
            document.head.appendChild(script)
          })

        const XLSX = await loadXLSX()
        const buffer = await f.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: 'array' })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        const csv = XLSX.utils.sheet_to_csv(firstSheet, { FS: '\t' })

        setPastedData(csv)
        setIsUploading(false)
        toast({
          title: 'Planilha Carregada',
          description: 'Dados extraídos nativamente com sucesso. Analise para prosseguir.',
        })
      } catch (err) {
        setIsUploading(false)
        toast({
          title: 'Erro de Leitura',
          description: 'Falha ao analisar arquivo Excel. Tente colar os dados.',
          variant: 'destructive',
        })
      }
    } else {
      const reader = new FileReader()
      reader.onload = (e) => setPastedData(e.target?.result as string)
      reader.readAsText(f)
    }
  }

  const loadSampleData = () => {
    setPastedData(`Matrícula\tNome\tDepartamento\tDia\tHoras Trabalhadas\tFaltas\tAtestados\tBatidas\tMotivo(s)
EMP-001\tAna Silva\t429 - Tecnologia\t01/05/2024\t08:00\t0\t0\t09:00 - 18:00\t
EMP-001\tAna Silva\t429 - Tecnologia\t02/05/2024\t08:00\t0\t0\t09:00 - 18:00\t
EMP-001\tAna Silva\t429 - Tecnologia\t03/05/2024\t00:00\t1\t0\t\tFalta
EMP-002\tCarlos Souza\t22401001 - RH\t01/05/2024\t08:00\t0\t0\t08:00 - 17:00\t
EMP-002\tCarlos Souza\t22401001 - RH\t02/05/2024\t00:00\t0\t1\t\tAtestado Médico
EMP-002\tCarlos Souza\t22401001 - RH\t03/05/2024\t00:00\t0\t0\t\tAbono | Abono (dias)`)
  }

  const handleCellChange = (id: string, field: keyof DailyRecord, value: string) => {
    setRawData((prev) =>
      prev.map((r) => (r.id === id ? { ...r, [field]: value, _edited: true } : r)),
    )
  }

  const handleDeleteRow = (id: string) => {
    setRawData((prev) => prev.filter((r) => r.id !== id))
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!isUploading) {
          onOpenChange(o)
          if (!o) {
            setPastedData('')
            setRawData([])
            setParseErrors([])
            setImportSuccess(null)
            setStep('input')
          }
        }
      }}
    >
      <DialogContent className="max-w-[90vw] max-h-[95vh] w-full overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Importar Espelho de Ponto</DialogTitle>
          <DialogDescription>
            Importe o relatório de ponto para mapear o status diário de cada colaborador, incluindo
            departamentos.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto p-6 pt-2 min-h-[400px]">
          {step === 'input' && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div
                className={cn(
                  'flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-6 rounded-lg border-2 border-dashed transition-colors',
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
                  if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0])
                }}
              >
                <div className="flex-1 w-full flex flex-col items-center sm:items-start text-center sm:text-left">
                  <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
                  <Label htmlFor="freq-file-upload" className="mb-2 block cursor-pointer">
                    Arraste o arquivo CSV/Excel ou clique para selecionar
                  </Label>
                  <Input
                    id="freq-file-upload"
                    type="file"
                    accept=".csv, .txt, .tsv, .xlsx, .xls"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    disabled={isUploading}
                    className="w-full bg-background hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('freq-file-upload')?.click()}
                  >
                    {isUploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      'Procurar Arquivo'
                    )}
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
                    <FileText className="mr-2 h-4 w-4" /> Dados de Exemplo
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Área de Transferência (Cole os dados aqui)</Label>
                <textarea
                  className="flex min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono whitespace-pre"
                  value={pastedData}
                  onChange={(e) => setPastedData(e.target.value)}
                  placeholder={`Estrutura Esperada:\nMatrícula\tNome\tDepartamento\tDia\tBatidas\tMotivo(s)`}
                  disabled={isUploading}
                />
              </div>
            </div>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-16 space-y-6 animate-in fade-in zoom-in duration-300">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
              <div className="text-center space-y-2 w-full max-w-md">
                <h3 className="text-xl font-semibold">Analisando Espelho de Ponto...</h3>
                <p className="text-sm text-muted-foreground font-medium">
                  Mapeando dados de frequência, motivos e status diário...
                </p>
              </div>
            </div>
          )}

          {step === 'preview' && (
            <div className="space-y-4 animate-in fade-in duration-300 h-full flex flex-col">
              <div className="bg-muted p-4 rounded-md flex justify-between items-center shrink-0">
                <div>
                  <h4 className="font-semibold text-lg">Validação e Análise</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    <strong className="text-foreground">{rawData.length}</strong> registros lidos,
                    agrupados em <strong className="text-foreground">{summaryData.length}</strong>{' '}
                    colaboradores.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setStep('input')}>
                  Voltar
                </Button>
              </div>

              {parseErrors.length > 0 && (
                <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-md text-sm shrink-0">
                  <div className="font-bold flex items-center gap-2 mb-2">
                    <AlertCircle className="h-4 w-4" /> Alertas
                  </div>
                  <ul className="list-disc pl-5 space-y-1 max-h-24 overflow-y-auto">
                    {parseErrors.map((e, i) => (
                      <li key={i}>{e}</li>
                    ))}
                  </ul>
                </div>
              )}

              <Tabs defaultValue="detalhes" className="flex-1 flex flex-col min-h-0">
                <TabsList className="grid w-full grid-cols-3 shrink-0">
                  <TabsTrigger value="detalhes">Detalhes (Registros Diários)</TabsTrigger>
                  <TabsTrigger value="resumo">Resumo Departamentos</TabsTrigger>
                  <TabsTrigger value="dias">Detalhamento de Dias</TabsTrigger>
                </TabsList>
                <TabsContent
                  value="detalhes"
                  className="flex-1 min-h-0 overflow-auto border mt-2 rounded-md bg-background shadow-sm"
                >
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0 z-10 shadow-sm">
                      <TableRow>
                        <TableHead className="w-10 px-4"></TableHead>
                        <TableHead>Matrícula</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Departamento</TableHead>
                        <TableHead>Dia</TableHead>
                        <TableHead>Batidas</TableHead>
                        <TableHead>Motivo(s)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {rawData.slice(0, 100).map((r) => (
                        <TableRow
                          key={r.id}
                          className={
                            r._edited
                              ? 'bg-amber-50/50 hover:bg-amber-50/80 dark:bg-amber-950/30'
                              : ''
                          }
                        >
                          <TableCell className="p-0 text-center border-r border-border/50">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                              onClick={() => handleDeleteRow(r.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                          <TableCell className="p-0 border-r border-border/50">
                            <EditableCell
                              value={r.matricula}
                              onChange={(v) => handleCellChange(r.id, 'matricula', v)}
                              className="font-medium"
                            />
                          </TableCell>
                          <TableCell className="p-0 border-r border-border/50">
                            <EditableCell
                              value={r.nome}
                              onChange={(v) => handleCellChange(r.id, 'nome', v)}
                            />
                          </TableCell>
                          <TableCell className="p-0 border-r border-border/50">
                            <EditableCell
                              value={r.departamento}
                              onChange={(v) => handleCellChange(r.id, 'departamento', v)}
                              className="text-muted-foreground"
                            />
                          </TableCell>
                          <TableCell className="p-0 border-r border-border/50">
                            <EditableCell
                              value={r.dia}
                              onChange={(v) => handleCellChange(r.id, 'dia', v)}
                            />
                          </TableCell>
                          <TableCell className="p-0 border-r border-border/50">
                            <EditableCell
                              value={r.batidas}
                              onChange={(v) => handleCellChange(r.id, 'batidas', v)}
                              className="text-muted-foreground"
                            />
                          </TableCell>
                          <TableCell className="p-0">
                            <EditableCell
                              value={r.motivos}
                              onChange={(v) => handleCellChange(r.id, 'motivos', v)}
                              className="font-medium"
                            />
                          </TableCell>
                        </TableRow>
                      ))}
                      {rawData.length > 100 && (
                        <TableRow>
                          <TableCell
                            colSpan={8}
                            className="text-center py-6 text-muted-foreground bg-muted/10 font-medium"
                          >
                            Mostrando primeiros 100 registros de {rawData.length}...
                          </TableCell>
                        </TableRow>
                      )}
                      {rawData.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-6">
                            Nenhum dado encontrado.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>
                <TabsContent
                  value="resumo"
                  className="flex-1 min-h-0 overflow-auto border mt-2 rounded-md bg-background shadow-sm"
                >
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0 z-10 shadow-sm">
                      <TableRow>
                        <TableHead>Colaborador</TableHead>
                        <TableHead>Matrícula</TableHead>
                        <TableHead>Nº Dept.</TableHead>
                        <TableHead>Departamento</TableHead>
                        <TableHead className="text-center">Dias Trab.</TableHead>
                        <TableHead className="text-center">Faltas</TableHead>
                        <TableHead className="text-center">Atestados</TableHead>
                        <TableHead className="text-center">Abonos</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {summaryData.map((s, i) => (
                        <TableRow key={i}>
                          <TableCell>
                            <div className="font-medium">{s.nome}</div>
                            {!s.empId && (
                              <div className="text-xs text-destructive font-bold">
                                (Não Encontrado)
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-muted-foreground">{s.matricula}</TableCell>
                          <TableCell className="text-muted-foreground">{s.deptCode}</TableCell>
                          <TableCell className="text-muted-foreground">{s.deptName}</TableCell>
                          <TableCell className="text-center font-bold text-emerald-600">
                            {s.worked}
                          </TableCell>
                          <TableCell className="text-center font-semibold text-destructive">
                            {s.faltas}
                          </TableCell>
                          <TableCell className="text-center font-semibold text-amber-600">
                            {s.atestados}
                          </TableCell>
                          <TableCell className="text-center font-semibold text-blue-600">
                            {s.abonos}
                          </TableCell>
                        </TableRow>
                      ))}
                      {summaryData.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center py-6">
                            Nenhum dado para resumir.
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </TabsContent>
                <TabsContent
                  value="dias"
                  className="flex-1 min-h-0 overflow-auto border mt-2 rounded-md bg-background shadow-sm p-4"
                >
                  {summaryData.length > 0 ? (
                    <Accordion type="multiple" className="w-full">
                      {summaryData.map((s, i) => (
                        <AccordionItem value={s.matricula || String(i)} key={s.matricula || i}>
                          <AccordionTrigger className="hover:no-underline hover:bg-muted/50 px-2 rounded-md transition-colors">
                            <div className="flex justify-between w-full pr-4 items-center">
                              <span className="font-semibold text-left">
                                {s.nome}{' '}
                                <span className="text-muted-foreground text-xs font-normal">
                                  ({s.matricula})
                                </span>
                              </span>
                              <Badge variant="outline">
                                {s.worked + s.faltas + s.atestados + s.abonos} registros mapeados
                              </Badge>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="px-2 pt-4 pb-2 border-t mt-2 space-y-4">
                            <div>
                              <p className="text-xs font-semibold text-muted-foreground mb-2">
                                Dias Trabalhados ({s.workedDates.length})
                              </p>
                              {s.workedDates.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                  {s.workedDates.map((d: string, idx: number) => (
                                    <Badge
                                      variant="outline"
                                      key={idx}
                                      className="bg-emerald-50 text-emerald-700 border-emerald-200 font-mono"
                                    >
                                      {d}
                                    </Badge>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-sm text-muted-foreground">Nenhum</span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {s.absenceDates.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                                    Faltas ({s.absenceDates.length})
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {s.absenceDates.map((d: string, idx: number) => (
                                      <Badge
                                        variant="outline"
                                        key={idx}
                                        className="bg-destructive/10 text-destructive border-destructive/20 font-mono"
                                      >
                                        {d}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {s.medicalCertificateDates.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                                    Atestados ({s.medicalCertificateDates.length})
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {s.medicalCertificateDates.map((d: string, idx: number) => (
                                      <Badge
                                        variant="outline"
                                        key={idx}
                                        className="bg-amber-50 text-amber-700 border-amber-200 font-mono"
                                      >
                                        {d}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                              {s.abonoDates.length > 0 && (
                                <div>
                                  <p className="text-xs font-semibold text-muted-foreground mb-2">
                                    Abonos ({s.abonoDates.length})
                                  </p>
                                  <div className="flex flex-wrap gap-2">
                                    {s.abonoDates.map((d: string, idx: number) => (
                                      <Badge
                                        variant="outline"
                                        key={idx}
                                        className="bg-blue-50 text-blue-700 border-blue-200 font-mono"
                                      >
                                        {d}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      Nenhum dado processado.
                    </div>
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}

          {step === 'success' && (
            <div className="py-12 flex flex-col items-center text-center space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold">Frequências Processadas!</h3>
              <p className="text-muted-foreground max-w-md">
                O espelho de ponto foi importado com os mapeamentos diários e dados de departamento.
              </p>

              <div className="bg-muted/50 p-6 rounded-xl w-full max-w-sm mt-4 grid grid-cols-2 gap-4 text-left border">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">
                    Novos Registros
                  </p>
                  <p className="text-3xl font-bold">{importSuccess?.created || 0}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Atualizados</p>
                  <p className="text-3xl font-bold text-primary">{importSuccess?.updated || 0}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter className="p-6 border-t shrink-0 bg-muted/10">
          {step === 'input' && (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancelar
              </Button>
              <Button onClick={handleAnalyze} disabled={!pastedData.trim() || isUploading}>
                <Calculator className="w-4 h-4 mr-2" /> Analisar Dados
              </Button>
            </>
          )}
          {step === 'preview' && (
            <div className="flex w-full justify-between items-center">
              <div className="text-sm text-muted-foreground">
                Pronto para consolidar{' '}
                <strong className="text-foreground">{summaryData.length}</strong> fechamentos.
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep('input')} disabled={isUploading}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={isUploading || summaryData.length === 0}
                  className="min-w-[200px]"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" /> Consolidando...
                    </>
                  ) : (
                    'Importar Frequências'
                  )}
                </Button>
              </div>
            </div>
          )}
          {step === 'success' && (
            <Button onClick={() => onOpenChange(false)} className="w-full sm:w-auto">
              Concluir e Fechar
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
