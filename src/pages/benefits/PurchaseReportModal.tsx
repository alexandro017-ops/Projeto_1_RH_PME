import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { Checkbox } from '@/components/ui/checkbox'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { BenefitPurchaseRecord } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'

type PreviewData = Omit<BenefitPurchaseRecord, 'id'> & { _edited?: boolean }

const EditableCell = ({
  value = '',
  onChange,
  type = 'text',
  align = 'left',
  className,
}: {
  value: string | number
  onChange: (val: string | number) => void
  type?: 'text' | 'number'
  align?: 'left' | 'right'
  className?: string
}) => {
  const [localValue, setLocalValue] = useState(value ?? '')
  const [isFocused, setIsFocused] = useState(false)

  useEffect(() => {
    if (!isFocused) {
      setLocalValue(value ?? '')
    }
  }, [value, isFocused])

  const handleBlur = () => {
    setIsFocused(false)
    if (localValue !== value) {
      if (type === 'number') {
        let s = String(localValue)
          .replace(/R\$|\s/g, '')
          .trim()
        const isNegative = s.startsWith('-')
        if (isNegative) s = s.substring(1)

        const lastC = s.lastIndexOf(',')
        const lastD = s.lastIndexOf('.')
        if (lastC > -1 && lastD > -1) {
          s = lastC > lastD ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
        } else if (lastC > -1) {
          s = s.replace(',', '.')
        }

        let parsed = parseFloat(s)
        if (isNaN(parsed)) parsed = 0
        if (isNegative) parsed = -parsed

        onChange(parsed)
        setLocalValue(parsed)
      } else {
        onChange(localValue)
      }
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur()
    }
  }

  let displayValue: string | number = localValue
  if (!isFocused && type === 'number' && typeof value === 'number') {
    displayValue = `R$ ${value.toFixed(2)}`
  }

  return (
    <Input
      value={displayValue}
      onChange={(e) => setLocalValue(e.target.value)}
      onFocus={() => setIsFocused(true)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className={cn(
        'h-12 text-sm border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-4 rounded-none bg-transparent focus:relative focus:z-10',
        align === 'right' && 'text-right',
        !isFocused &&
          type === 'number' &&
          typeof value === 'number' &&
          value < 0 &&
          'text-destructive',
        !isFocused &&
          type === 'number' &&
          typeof value === 'number' &&
          value >= 0 &&
          'text-primary',
        className,
      )}
    />
  )
}

export function PurchaseReportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const navigate = useNavigate()
  const [step, setStep] = useState<'input' | 'processing' | 'preview' | 'success'>('input')
  const [pastedData, setPastedData] = useState('')
  const [exactSync, setExactSync] = useState(false)
  const [competence, setCompetence] = useState(() => {
    const d = new Date()
    return `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
  })
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [progress, setProgress] = useState(0)
  const [processingStats, setProcessingStats] = useState({ total: 0, processed: 0 })
  const { importBenefitPurchases } = useHrStore()
  const { toast } = useToast()

  const [parsedPreview, setParsedPreview] = useState<{
    data: PreviewData[]
    errors: string[]
  } | null>(null)

  const handleAnalyze = () => {
    if (!pastedData.trim())
      return toast({ title: 'Aviso', description: 'Insira os dados.', variant: 'destructive' })

    setStep('processing')
    setProgress(0)

    setTimeout(() => {
      const lines = pastedData.split(/\r?\n/).filter((l) => l.trim().length > 0)
      if (lines.length < 2) {
        setParsedPreview({ data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] })
        setStep('preview')
        return
      }

      const firstLine = lines[0]
      const separator = firstLine.includes('\t') ? '\t' : firstLine.includes(';') ? ';' : ','
      const cleanHeader = (s: string) =>
        s
          .trim()
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .replace(/[^a-z0-9]/g, '')

      const headers = parseCSVLine(firstLine, separator)
      const cleanHeaders = headers.map(cleanHeader)

      const validLines = lines
        .slice(1)
        .filter((l) => l.replace(new RegExp(separator, 'g'), '').trim().length > 0)

      const idxMat = cleanHeaders.findIndex((h) => h.includes('matricula') || h === 'mat')
      const idxNome = cleanHeaders.findIndex((h) => h.includes('nome'))
      const idxCat = cleanHeaders.findIndex((h) => h.includes('categoria'))
      const idxDptCod = cleanHeaders.findIndex(
        (h) =>
          h.includes('ndodepartamento') ||
          h.includes('numerododepartamento') ||
          h.includes('cod') ||
          h.includes('ndodepto'),
      )
      const idxDptNome = cleanHeaders.findIndex((h) => h === 'departamento' || h.includes('depto'))
      const idxData = cleanHeaders.findIndex(
        (h) => h.includes('data') || h.includes('compra') || h.includes('dt'),
      )
      const idxVal = cleanHeaders.findIndex((h) => h.includes('valor'))
      const idxCompetence = cleanHeaders.findIndex(
        (h) => h.includes('competencia') || h === 'mesano' || h === 'ref' || h === 'mes',
      )

      if (idxMat === -1 || idxCat === -1 || idxVal === -1) {
        setParsedPreview({
          data: [],
          errors: ['Colunas obrigatórias não encontradas: Matrícula, Categoria, Valor.'],
        })
        setStep('preview')
        return
      }

      const data: PreviewData[] = []
      const errors: string[] = []
      setProcessingStats({ total: validLines.length, processed: 0 })

      const chunkSize = 1000
      let index = 0

      const processChunk = () => {
        const end = Math.min(index + chunkSize, validLines.length)
        for (let i = index; i < end; i++) {
          const cols = parseCSVLine(validLines[i], separator)
          const matricula = cols[idxMat]?.trim() || ''
          const category = cols[idxCat]?.trim() || ''
          const valStr = cols[idxVal]?.trim() || ''

          if (!matricula || !category || !valStr) {
            errors.push(
              `Linha ${i + 2}: Matrícula, Categoria ou Valor ausentes. Registro ignorado.`,
            )
            continue
          }

          let s = valStr.replace(/R\$|\s/g, '').trim()
          const isNegative = s.startsWith('-')
          if (isNegative) s = s.substring(1)

          const lastC = s.lastIndexOf(',')
          const lastD = s.lastIndexOf('.')
          if (lastC > -1 && lastD > -1) {
            s = lastC > lastD ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '')
          } else if (lastC > -1) {
            s = s.replace(',', '.')
          }

          let purchaseValue = parseFloat(s)

          if (isNaN(purchaseValue)) {
            errors.push(`Linha ${i + 2}: Valor numérico inválido. Registro ignorado.`)
            continue
          }

          if (isNegative) {
            purchaseValue = -purchaseValue
          }

          const rawDate = idxData !== -1 && cols[idxData] ? cols[idxData].trim() : ''
          const hasDate = rawDate.length > 0
          const finalDate = hasDate ? rawDate : new Date().toLocaleDateString('pt-BR')

          let rowCompetence = competence
          if (idxCompetence !== -1 && cols[idxCompetence] && cols[idxCompetence].trim()) {
            rowCompetence = cols[idxCompetence].trim()
          } else if (hasDate) {
            const parts = rawDate.split(/[-/]/)
            if (parts.length >= 3) {
              const mm = parts[parts.length - 2].padStart(2, '0')
              const yy = parts[parts.length - 1]
              const yyyy = yy.length === 2 ? '20' + yy : yy
              rowCompetence = `${mm}/${yyyy}`
            }
          }

          data.push({
            matricula,
            category,
            purchaseValue,
            employeeName:
              idxNome !== -1 && cols[idxNome] ? cols[idxNome].trim() : 'Colaborador ' + matricula,
            purchaseDate: finalDate,
            departmentCode:
              idxDptCod !== -1 && cols[idxDptCod] ? cols[idxDptCod].trim() : undefined,
            departmentName: idxDptNome !== -1 && cols[idxDptNome] ? cols[idxDptNome].trim() : '',
            competence: rowCompetence,
          })
        }

        index = end
        setProgress(Math.round((index / validLines.length) * 100))
        setProcessingStats({ total: validLines.length, processed: index })

        if (index < validLines.length) {
          setTimeout(processChunk, 10)
        } else {
          setTimeout(() => {
            setParsedPreview({ data, errors })
            setStep('preview')
          }, 300)
        }
      }

      setTimeout(processChunk, 50)
    }, 50)
  }

  const handleImport = () => {
    if (!parsedPreview) return
    setIsUploading(true)

    setTimeout(() => {
      if (parsedPreview.data.length > 0) {
        const cleanedData = parsedPreview.data.map(({ _edited, ...rest }) => rest)

        importBenefitPurchases(
          cleanedData,
          {
            date: new Date().toLocaleString('pt-BR'),
            type: 'Importação de Compras em Massa',
            status: 'Sucesso',
            totalRecords: cleanedData.length,
            fileName: 'compras_beneficios_importadas.csv',
            records: cleanedData.map((d) => ({
              employeeName: d.employeeName,
              matricula: d.matricula,
              benefitType: d.category,
              value: d.purchaseValue,
              competence: d.competence,
              action: 'Criado',
            })),
          },
          exactSync,
        )
      }
      setStep('success')
      setIsUploading(false)
      toast({
        title: 'Importação Concluída',
        description: `${parsedPreview.data.length} registros integrados ao repositório histórico.`,
      })
    }, 150)
  }

  const handleFile = async (f: File) => {
    setPastedData('')
    setParsedPreview(null)
    setStep('input')
    setProgress(0)
    setProcessingStats({ total: 0, processed: 0 })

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

  const handleCellChange = (index: number, field: keyof PreviewData, value: any) => {
    setParsedPreview((prev) => {
      if (!prev) return prev
      const newData = [...prev.data]
      newData[index] = { ...newData[index], [field]: value, _edited: true }
      return { ...prev, data: newData }
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) {
          setPastedData('')
          setParsedPreview(null)
          setExactSync(false)
          setStep('input')
          setProgress(0)
          setProcessingStats({ total: 0, processed: 0 })
        }
      }}
    >
      <DialogContent className="max-w-6xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Importar Compras de Benefícios</DialogTitle>
          <DialogDescription>
            Importe dados de relatórios das operadoras para alimentar o repositório histórico.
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
                  <Label htmlFor="file-upload-purchases" className="mb-2 block cursor-pointer">
                    Arraste um arquivo (.xlsx, .xls, .csv, .txt) ou selecione
                  </Label>
                  <Input
                    id="file-upload-purchases"
                    type="file"
                    accept=".xlsx, .xls, .csv, .txt, .tsv"
                    onClick={(e) => {
                      ;(e.target as HTMLInputElement).value = ''
                    }}
                    onChange={(e) => {
                      if (e.target.files?.[0]) handleFile(e.target.files[0])
                    }}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={isUploading}
                    onClick={() => document.getElementById('file-upload-purchases')?.click()}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin mr-2" /> Carregando...
                      </>
                    ) : (
                      'Procurar Arquivo'
                    )}
                  </Button>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Label>Área de Transferência</Label>
                <textarea
                  className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono whitespace-pre"
                  value={pastedData}
                  onChange={(e) => {
                    setPastedData(e.target.value)
                    if (parsedPreview) setParsedPreview(null)
                  }}
                  disabled={isUploading}
                  placeholder="Cole os dados aqui ou visualize o preview do arquivo carregado..."
                />
              </div>

              <div className="flex flex-col sm:flex-row gap-4 mt-4 bg-muted/50 p-4 rounded-md border">
                <div className="flex-1">
                  <Label
                    htmlFor="competence-input"
                    className="mb-2 block font-semibold text-primary"
                  >
                    Competência Padrão (Mês/Ano)
                  </Label>
                  <Input
                    id="competence-input"
                    value={competence}
                    onChange={(e) => setCompetence(e.target.value)}
                    placeholder="Ex: 05/2024"
                    className="bg-background"
                  />
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Aplicado caso a planilha não possua uma coluna de data válida.
                  </p>
                </div>
                <div className="flex-1 flex flex-col justify-end pb-1 gap-2">
                  <div className="flex items-center gap-2">
                    <Checkbox
                      id="exact-sync-purchases"
                      checked={exactSync}
                      onCheckedChange={(c) => setExactSync(c as boolean)}
                    />
                    <Label
                      htmlFor="exact-sync-purchases"
                      className="cursor-pointer font-bold text-destructive"
                    >
                      Sincronização Completa (Hard Reset)
                    </Label>
                  </div>
                  <p className="text-xs text-muted-foreground ml-6 leading-tight">
                    Substitui os registros do repositório das competências desta planilha,
                    eliminando eventuais "dados fantasmas".
                  </p>
                </div>
              </div>
            </>
          )}

          {step === 'processing' && (
            <div className="flex flex-col items-center justify-center py-16 space-y-6 animate-in fade-in zoom-in duration-300">
              <Loader2 className="h-12 w-12 text-primary animate-spin" />
              <div className="text-center space-y-2 w-full max-w-md">
                <h3 className="text-xl font-semibold">Processando Dados em Lote...</h3>
                <Progress value={progress} className="h-2 w-full" />
                <p className="text-sm text-muted-foreground font-medium">
                  Processando {processingStats.processed} de {processingStats.total} registros...
                </p>
              </div>
            </div>
          )}

          {step === 'preview' && parsedPreview && (
            <div className="space-y-4 animate-in fade-in duration-300">
              <div className="bg-muted p-4 rounded-md flex justify-between items-center">
                <div>
                  <h4 className="font-semibold text-lg">Resumo da Análise</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    <strong className="text-foreground">{parsedPreview.data.length}</strong>{' '}
                    registros encontrados no arquivo e prontos para sincronização.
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
              <div className="border rounded-md max-h-[400px] overflow-y-auto relative bg-background shadow-sm">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0 z-10 shadow-sm">
                    <TableRow>
                      <TableHead>Matrícula</TableHead>
                      <TableHead>Nome</TableHead>
                      <TableHead>Categoria</TableHead>
                      <TableHead>Data Compra</TableHead>
                      <TableHead>Competência</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedPreview.data.slice(0, 100).map((p, i) => (
                      <TableRow
                        key={i}
                        className={
                          p._edited
                            ? 'bg-amber-50/50 hover:bg-amber-50/80 dark:bg-amber-950/30'
                            : ''
                        }
                      >
                        <TableCell className="p-0 border-r border-border/50">
                          <EditableCell
                            value={p.matricula}
                            onChange={(v) => handleCellChange(i, 'matricula', v)}
                            className="font-medium"
                          />
                        </TableCell>
                        <TableCell className="p-0 border-r border-border/50">
                          <EditableCell
                            value={p.employeeName || ''}
                            onChange={(v) => handleCellChange(i, 'employeeName', v)}
                          />
                        </TableCell>
                        <TableCell className="p-0 border-r border-border/50">
                          <EditableCell
                            value={p.category}
                            onChange={(v) => handleCellChange(i, 'category', v)}
                          />
                        </TableCell>
                        <TableCell className="p-0 border-r border-border/50">
                          <EditableCell
                            value={p.purchaseDate}
                            onChange={(v) => handleCellChange(i, 'purchaseDate', v)}
                          />
                        </TableCell>
                        <TableCell className="p-0 border-r border-border/50">
                          <EditableCell
                            value={p.competence || ''}
                            onChange={(v) => handleCellChange(i, 'competence', v)}
                            className="text-muted-foreground"
                          />
                        </TableCell>
                        <TableCell className="p-0">
                          <EditableCell
                            value={p.purchaseValue}
                            onChange={(v) => handleCellChange(i, 'purchaseValue', v)}
                            type="number"
                            align="right"
                            className="font-semibold"
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                    {parsedPreview.data.length > 100 && (
                      <TableRow>
                        <TableCell
                          colSpan={6}
                          className="text-center py-6 text-muted-foreground bg-muted/10 font-medium"
                        >
                          Mostrando primeiros 100 registros de {parsedPreview.data.length}...
                        </TableCell>
                      </TableRow>
                    )}
                    {parsedPreview.data.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-6">
                          Nenhum dado válido encontrado.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-8 flex flex-col items-center text-center space-y-4 animate-in fade-in zoom-in duration-300">
              <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold">Importação Concluída</h3>
              <p className="text-muted-foreground max-w-md">
                A planilha foi processada com sucesso, atualizando os colaboradores e populando o
                repositório histórico de compras.
              </p>

              <div className="bg-muted/50 p-6 rounded-xl w-full max-w-sm mt-4 grid grid-cols-2 gap-4 text-left border">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Total Lidas</p>
                  <p className="text-3xl font-bold">{processingStats.total}</p>
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-1">Total Salvas</p>
                  <p className="text-3xl font-bold text-emerald-600">
                    {parsedPreview?.data.length}
                  </p>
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
                Analisar Dados
              </Button>
            </>
          )}
          {step === 'preview' && (
            <div className="flex w-full justify-between items-center">
              <div className="text-sm text-muted-foreground font-medium px-2">
                Pronto para sincronizar{' '}
                <strong className="text-foreground">{parsedPreview?.data.length}</strong> registros
                encontrados.
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setStep('input')} disabled={isUploading}>
                  Cancelar
                </Button>
                <Button
                  onClick={handleImport}
                  disabled={isUploading || parsedPreview?.data.length === 0}
                  className="min-w-[200px]"
                >
                  {isUploading ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Salvando...
                    </div>
                  ) : (
                    'Confirmar Importação'
                  )}
                </Button>
              </div>
            </div>
          )}
          {step === 'success' && (
            <div className="flex w-full justify-end gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Fechar
              </Button>
              <Button
                onClick={() => {
                  onOpenChange(false)
                  navigate('/')
                }}
                className="bg-primary"
              >
                Voltar ao Dashboard
              </Button>
            </div>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
