import { useState } from 'react'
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
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { BenefitPurchaseRecord } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'

export function PurchaseReportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const [step, setStep] = useState<'input' | 'preview' | 'success'>('input')
  const [pastedData, setPastedData] = useState('')
  const [exactSync, setExactSync] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const { importBenefitPurchases } = useHrStore()
  const { toast } = useToast()

  const [parsedPreview, setParsedPreview] = useState<{
    data: Omit<BenefitPurchaseRecord, 'id'>[]
    errors: string[]
  } | null>(null)

  const handleAnalyze = () => {
    if (!pastedData.trim())
      return toast({ title: 'Aviso', description: 'Insira os dados.', variant: 'destructive' })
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

    const validLines = lines.filter(
      (l) => l.replace(new RegExp(separator, 'g'), '').trim().length > 0,
    )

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
    const idxData = cleanHeaders.findIndex((h) => h.includes('data'))
    const idxVal = cleanHeaders.findIndex((h) => h.includes('valor'))

    if (idxMat === -1 || idxCat === -1 || idxVal === -1) {
      setParsedPreview({
        data: [],
        errors: ['Colunas obrigatórias não encontradas: Matrícula, Categoria, Valor.'],
      })
      setStep('preview')
      return
    }

    const data: Omit<BenefitPurchaseRecord, 'id'>[] = []
    const errors: string[] = []

    for (let i = 1; i < validLines.length; i++) {
      const cols = parseCSVLine(validLines[i], separator)
      const matricula = cols[idxMat] || ''
      const category = cols[idxCat] || ''
      const valStr = cols[idxVal] || ''

      if (!matricula || !category || !valStr) {
        errors.push(`Linha ${i + 1}: Matrícula, Categoria ou Valor ausentes. Registro ignorado.`)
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

      const purchaseValue = Math.abs(parseFloat(s))

      if (isNaN(purchaseValue)) {
        errors.push(`Linha ${i + 1}: Valor numérico inválido. Registro ignorado.`)
        continue
      }

      data.push({
        matricula,
        category,
        purchaseValue,
        employeeName: idxNome !== -1 ? cols[idxNome] || '' : 'Colaborador ' + matricula,
        purchaseDate:
          idxData !== -1 && cols[idxData] ? cols[idxData] : new Date().toLocaleDateString('pt-BR'),
        departmentCode: idxDptCod !== -1 ? cols[idxDptCod] || undefined : undefined,
        departmentName: idxDptNome !== -1 ? cols[idxDptNome] || '' : '',
      })
    }

    setParsedPreview({ data, errors })
    setStep('preview')
  }

  const handleImport = () => {
    if (!parsedPreview) return
    setIsUploading(true)
    setTimeout(() => {
      if (parsedPreview.data.length > 0) {
        importBenefitPurchases(
          parsedPreview.data,
          {
            date: new Date().toLocaleString('pt-BR'),
            type: 'Importação de Compras em Massa',
            status: 'Sucesso',
            totalRecords: parsedPreview.data.length,
            fileName: 'compras_beneficios_importadas.csv',
            records: parsedPreview.data.map((d) => ({
              employeeName: d.employeeName,
              matricula: d.matricula,
              benefitType: d.category,
              value: d.purchaseValue,
              action: 'Atualizado',
            })),
          },
          exactSync,
        )
        setStep('success')
        toast({
          title: 'Importação Concluída',
          description: `${parsedPreview.data.length} registros integrados.`,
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
    setPastedData(`MATRICULA;NOME;CATEGORIA;Nº DO DEPARTAMENTO;DEPARTAMENTO;DATA DA COMPRA;VALOR DA COMPRA
508980;ANDERSON PEREIRA DOS SANTOS;01.02.10.Vale Transporte;16501001;PERFETTI - VINHEDO / SP;28/01/2026;-R$ 78,00
508997;CINTHIA EVANGELISTA DE SOUZA LIMA;01.02.09.Vale Refeição;26101007;DHL - BRASILIA/DF;28/01/2026;-R$ 141,70
508998;LUCAS DE OLIVEIRA DIAS;01.02.17.Mobilidade;26101007;DHL - BRASILIA/DF;28/01/2026;-R$ 115,40
508920;MALCON HENRIQUE NUNES SIQUEIRA;01.02.10.Vale Transporte;25001170;IRON MOUNTAIN - TAGUATINGA/DF;28/01/2026;-R$ 34,00`)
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
        }
      }}
    >
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Importar Compras de Benefícios</DialogTitle>
          <DialogDescription>
            Importe dados de relatórios das operadoras ou exportados do sistema.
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
                    Arraste um arquivo (.xlsx, .csv) ou selecione
                  </Label>
                  <Input
                    id="file-upload-purchases"
                    type="file"
                    accept=".csv, .txt, .tsv, .xlsx, .xls"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                    className="hidden"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => document.getElementById('file-upload-purchases')?.click()}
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
                  id="exact-sync-purchases"
                  checked={exactSync}
                  onCheckedChange={(c) => setExactSync(c as boolean)}
                />
                <Label htmlFor="exact-sync-purchases" className="cursor-pointer leading-snug">
                  Sincronização Completa (Opções de compra e categorias não presentes nesta planilha
                  serão inativadas no sistema)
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
                      <TableHead>Categoria</TableHead>
                      <TableHead>Data Compra</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {parsedPreview.data.map((p, i) => (
                      <TableRow key={i}>
                        <TableCell className="font-medium">{p.matricula}</TableCell>
                        <TableCell>{p.employeeName}</TableCell>
                        <TableCell>{p.category}</TableCell>
                        <TableCell>{p.purchaseDate}</TableCell>
                        <TableCell className="text-right">
                          R$ {p.purchaseValue.toFixed(2)}
                        </TableCell>
                      </TableRow>
                    ))}
                    {parsedPreview.data.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={5} className="text-center py-6">
                          Nenhum dado válido.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}

          {step === 'success' && (
            <div className="py-8 flex flex-col items-center text-center space-y-4">
              <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="text-2xl font-bold">Importação Concluída</h3>
              <p className="text-muted-foreground">O banco de dados de compras foi atualizado.</p>
            </div>
          )}
        </div>

        <DialogFooter className="p-6 border-t shrink-0">
          {step === 'input' && (
            <>
              <Button variant="outline" onClick={() => onOpenChange(false)}>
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
          {step === 'success' && <Button onClick={() => onOpenChange(false)}>Fechar</Button>}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
