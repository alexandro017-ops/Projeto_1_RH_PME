import { useState } from 'react'
import {
  UploadCloud,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Trash2,
  ShoppingCart,
  Download,
} from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { BenefitPurchaseRecord } from '@/lib/types'
import { parseCSVLine } from '@/lib/utils'

export function PurchaseOptionsModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { benefitPurchases = [], deleteBenefitPurchase, importBenefitPurchases } = useHrStore()
  const { toast } = useToast()
  const [step, setStep] = useState<'input' | 'processing' | 'preview' | 'success'>('input')
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [exactSync, setExactSync] = useState(false)
  const [progress, setProgress] = useState(0)
  const [processingStats, setProcessingStats] = useState({ total: 0, processed: 0 })
  const [parsedPreview, setParsedPreview] = useState<{
    data: Partial<BenefitPurchaseRecord>[]
    errors: string[]
  } | null>(null)
  const [activeTab, setActiveTab] = useState('list')

  const handleAnalyze = () => {
    if (!pastedData.trim()) {
      return toast({ title: 'Aviso', description: 'Insira os dados.', variant: 'destructive' })
    }

    setStep('processing')
    setProgress(0)

    setTimeout(() => {
      const lines = pastedData.split(/\r?\n/).filter((l) => l.trim().length > 0)
      if (lines.length < 2) {
        setParsedPreview({ data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] })
        return setStep('preview')
      }

      const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') ? ';' : ','
      const norm = (s: string) =>
        s
          .trim()
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
      const headers = parseCSVLine(lines[0], sep).map(norm)

      const validLines = lines.filter((l) => l.replace(new RegExp(sep, 'g'), '').trim().length > 0)

      const id = {
        mat: headers.findIndex((h) => h === 'matricula' || h.includes('mat')),
        nom: headers.findIndex((h) => h === 'nome' || h.includes('nome')),
        cat: headers.findIndex((h) => h === 'categoria' || h.includes('cat')),
        depNum: headers.findIndex(
          (h) => h.includes('nº') || h.includes('no do dep') || h.includes('num'),
        ),
        dep: headers.findIndex(
          (h) =>
            (h === 'departamento' || h.includes('dep')) &&
            !h.includes('nº') &&
            !h.includes('no do') &&
            !h.includes('num'),
        ),
        dat: headers.findIndex((h) => h.includes('data') || h.includes('dt')),
        val: headers.findIndex((h) => h.includes('valor')),
        obs: headers.findIndex((h) => h.includes('obs')),
      }

      const data: Partial<BenefitPurchaseRecord>[] = []
      const errors: string[] = []
      setProcessingStats({ total: validLines.length - 1, processed: 0 })

      const chunkSize = 1000
      let index = 1

      const processChunk = () => {
        const end = Math.min(index + chunkSize, validLines.length)
        for (let i = index; i < end; i++) {
          const c = parseCSVLine(validLines[i], sep)
          if (!c.length) continue

          if (!c[id.mat] || !c[id.nom]) {
            if (c.join('').trim()) errors.push(`Linha ${i + 1}: Matrícula/Nome ausente.`)
            continue
          }

          let val = 0
          if (id.val !== -1 && c[id.val]) {
            let s = c[id.val].replace(/R\$|\s/g, '').replace('-', '')
            if (s.includes(',') && s.includes('.')) {
              s =
                s.lastIndexOf(',') > s.lastIndexOf('.')
                  ? s.replace(/\./g, '').replace(',', '.')
                  : s.replace(/,/g, '')
            } else {
              s = s.replace(',', '.')
            }
            val = Math.abs(parseFloat(s)) || 0
          }

          data.push({
            matricula: c[id.mat]?.trim(),
            employeeName: c[id.nom]?.trim(),
            category: id.cat !== -1 && c[id.cat] ? c[id.cat].trim() : 'Outros',
            departmentCode: id.depNum !== -1 && c[id.depNum] ? c[id.depNum].trim() : undefined,
            departmentName:
              id.dep !== -1 && c[id.dep]
                ? c[id.dep].trim()
                : c[id.depNum]?.trim() || 'Não informado',
            purchaseValue: val,
            purchaseDate:
              id.dat !== -1 && c[id.dat] && c[id.dat].trim()
                ? c[id.dat].trim()
                : new Date().toLocaleDateString('pt-BR'),
            observacoes: id.obs !== -1 && c[id.obs] ? c[id.obs].trim() : undefined,
          })
        }

        index = end
        setProgress(Math.round((index / validLines.length) * 100))
        setProcessingStats({ total: validLines.length - 1, processed: index - 1 })

        if (index < validLines.length) {
          setTimeout(processChunk, 10)
        } else {
          setTimeout(() => {
            setParsedPreview({ data, errors })
            setStep('preview')
          }, 200)
        }
      }

      setTimeout(processChunk, 20)
    }, 50)
  }

  const handleImport = () => {
    if (!parsedPreview) return
    setIsUploading(true)

    setTimeout(() => {
      if (parsedPreview.data.length > 0 || exactSync) {
        importBenefitPurchases(
          parsedPreview.data as Omit<BenefitPurchaseRecord, 'id'>[],
          {
            date: new Date().toLocaleString('pt-BR'),
            type: 'Opções de Compra em Massa',
            status: 'Sucesso',
            fileName: 'importacao_opcoes_compra.csv',
            totalRecords: parsedPreview.data.length,
            records: parsedPreview.data.map((r) => ({
              employeeName: r.employeeName || '',
              matricula: r.matricula || '',
              departmentName: r.departmentName,
              benefitType: r.category || 'Não definido',
              value: r.purchaseValue || 0,
              action: 'Criado',
            })),
          },
          exactSync,
        )
        setStep('success')
        toast({
          title: 'Sucesso',
          description: `${parsedPreview.data.length} registros processados com sucesso.`,
        })
      }
      setIsUploading(false)
    }, 150)
  }

  const handleExport = () => {
    const headers = [
      'MATRICULA',
      'NOME',
      'CATEGORIA',
      'Nº DO DEPARTAMENTO',
      'DEPARTAMENTO',
      'DATA DA COMPRA',
      'VALOR DA COMPRA',
    ]
    const rows = (benefitPurchases || []).map((p) => {
      const valFormatted = p.purchaseValue.toLocaleString('pt-BR', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
      return [
        p.matricula,
        p.employeeName,
        p.category,
        p.departmentCode || '',
        p.departmentName,
        p.purchaseDate,
        `-R$ ${valFormatted}`,
      ].join('\t')
    })

    const tsv = [headers.join('\t'), ...rows].join('\n')
    const blob = new Blob([tsv], { type: 'text/tab-separated-values' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `compras_beneficios_${new Date().toISOString().split('T')[0]}.tsv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)

    toast({
      title: 'Exportação Concluída',
      description: 'O arquivo foi gerado para edição em lote.',
    })
  }

  const loadSample = () => {
    setPastedData(`MATRICULA\tNOME\tCATEGORIA\tNº DO DEPARTAMENTO\tDEPARTAMENTO\tDATA DA COMPRA\tVALOR DA COMPRA
508980\tANDERSON PEREIRA DOS SANTOS\t01.02.10.Vale Transporte\t16501001\tPERFETTI - VINHEDO / SP\t28/01/2026\t-R$ 78,00
508981\tLARISSA CAROLINE BARBOSA DOS SANTOS\t01.02.10.Vale Transporte\t16501001\tPERFETTI - VINHEDO / SP\t28/01/2026\t-R$ 72,00
508979\tROBSON JOSE SARAIVA\t01.02.10.Vale Transporte\t16501001\tPERFETTI - VINHEDO / SP\t28/01/2026\t-R$ 144,00
508997\tCINTHIA EVANGELISTA LIMA\t01.02.09.Vale Refeição\t26101007\tDHL - BRASILIA/DF\t28/01/2026\t-R$ 141,70`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        onOpenChange(o)
        if (!o) {
          setStep('input')
          setPastedData('')
          setExactSync(false)
          setParsedPreview(null)
          setActiveTab('list')
        }
      }}
    >
      <DialogContent className="max-w-6xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2 shrink-0 bg-background z-10">
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" /> Opções de Compra
          </DialogTitle>
          <DialogDescription>
            Gerencie as opções e relatórios de compra de benefícios. Importe, edite ou exporte para
            atualização em lote.
          </DialogDescription>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(val) => {
            setActiveTab(val)
            if (val === 'import') setStep('input')
          }}
          className="flex-1 flex flex-col min-h-0"
        >
          <div className="px-6 border-b shrink-0 bg-background z-10 flex justify-between items-center">
            <TabsList className="mb-[-1px]">
              <TabsTrigger value="list">Registros Ativos</TabsTrigger>
              <TabsTrigger value="import">Importação em Massa</TabsTrigger>
            </TabsList>
            {activeTab === 'list' && (benefitPurchases?.length || 0) > 0 && (
              <Button
                variant="outline"
                size="sm"
                className="mb-1 gap-2 text-primary border-primary/20 hover:bg-primary/5"
                onClick={handleExport}
              >
                <Download className="h-4 w-4" /> Exportar Dados
              </Button>
            )}
          </div>

          <TabsContent value="list" className="flex-1 p-0 m-0 overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
                <TableRow>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Data Compra</TableHead>
                  <TableHead className="text-right">Valor Compra</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {(benefitPurchases || []).map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.employeeName}</div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        {p.matricula} • {p.departmentCode ? `${p.departmentCode} - ` : ''}
                        {p.departmentName}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium">{p.category}</TableCell>
                    <TableCell className="text-sm">{p.purchaseDate}</TableCell>
                    <TableCell className="text-right font-semibold text-destructive whitespace-nowrap">
                      - R${' '}
                      {p.purchaseValue?.toLocaleString('pt-BR', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      }) || '0,00'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => deleteBenefitPurchase(p.id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive hover:text-destructive/80" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {(benefitPurchases || []).length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                      Nenhuma opção de compra encontrada. Importe ou cadastre novos registros.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </TabsContent>

          <TabsContent value="import" className="flex-1 p-6 m-0 overflow-auto flex flex-col gap-4">
            {step === 'input' && (
              <>
                <div className="flex justify-between items-end">
                  <Label>Cole os dados da planilha</Label>
                  <Button variant="secondary" size="sm" onClick={loadSample}>
                    Carregar Amostra
                  </Button>
                </div>
                <textarea
                  className="flex flex-1 min-h-[250px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono whitespace-pre resize-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={pastedData}
                  onChange={(e) => {
                    setPastedData(e.target.value)
                    if (parsedPreview) setParsedPreview(null)
                  }}
                  placeholder="MATRICULA&#9;NOME&#9;CATEGORIA&#9;Nº DO DEPARTAMENTO&#9;DEPARTAMENTO&#9;DATA DA COMPRA&#9;VALOR DA COMPRA..."
                />
                <div className="flex items-start gap-2 mt-2 p-3 bg-destructive/5 text-destructive-foreground rounded-md border border-destructive/20">
                  <Checkbox
                    id="exact-sync-purchases"
                    checked={exactSync}
                    onCheckedChange={(c) => setExactSync(c as boolean)}
                    className="mt-1 data-[state=checked]:bg-destructive data-[state=checked]:border-destructive"
                  />
                  <Label
                    htmlFor="exact-sync-purchases"
                    className="cursor-pointer leading-snug font-semibold text-sm"
                  >
                    Hard Reset / Substituição Completa
                    <span className="block text-xs font-normal opacity-80 mt-1">
                      Apaga TODOS os registros atuais de compra e mantém apenas os contidos nesta
                      planilha, garantindo sincronia perfeita com a origem (Sem registros
                      fantasmas).
                    </span>
                  </Label>
                </div>
                <div className="flex justify-end mt-2">
                  <Button onClick={handleAnalyze} disabled={!pastedData.trim()} size="lg">
                    Analisar Dados
                  </Button>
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
              <div className="flex flex-col h-full gap-4">
                <div className="bg-muted p-4 rounded-md flex justify-between items-center shrink-0">
                  <div>
                    <h4 className="font-semibold text-lg">Pré-visualização da Importação</h4>
                    <p className="text-sm text-muted-foreground">
                      <strong className="text-foreground">{parsedPreview.data.length}</strong>{' '}
                      registros validados e prontos para importar.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setStep('input')}>
                    Voltar e Editar
                  </Button>
                </div>

                {parsedPreview.errors.length > 0 && (
                  <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm shrink-0 border border-destructive/20">
                    <div className="font-bold flex items-center gap-2 mb-1">
                      <AlertCircle className="h-4 w-4" /> Alertas Encontrados
                    </div>
                    <ul className="list-disc pl-5 max-h-20 overflow-auto">
                      {parsedPreview.errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border rounded-md flex-1 overflow-auto bg-background shadow-sm">
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0 z-10 shadow-sm">
                      <TableRow>
                        <TableHead>Colaborador</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Departamento</TableHead>
                        <TableHead>Data Compra</TableHead>
                        <TableHead className="text-right">Valor Compra</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedPreview.data.slice(0, 100).map((emp, i) => (
                        <TableRow key={i} className="hover:bg-muted/30">
                          <TableCell>
                            <div className="font-medium text-sm">{emp.employeeName}</div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              Mat: {emp.matricula}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={emp.category || ''}
                              onChange={(e) => {
                                const newData = [...parsedPreview.data]
                                newData[i].category = e.target.value
                                setParsedPreview({ ...parsedPreview, data: newData })
                              }}
                              className="h-8 text-xs min-w-[180px]"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">{emp.departmentName}</div>
                            {emp.departmentCode && (
                              <div className="text-xs text-muted-foreground">
                                Nº: {emp.departmentCode}
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="text-sm whitespace-nowrap">
                            {emp.purchaseDate}
                          </TableCell>
                          <TableCell className="text-right font-medium text-destructive whitespace-nowrap">
                            - R${' '}
                            {emp.purchaseValue?.toLocaleString('pt-BR', {
                              minimumFractionDigits: 2,
                              maximumFractionDigits: 2,
                            }) || '0,00'}
                          </TableCell>
                        </TableRow>
                      ))}
                      {parsedPreview.data.length > 100 && (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="text-center py-6 text-muted-foreground bg-muted/10 font-medium"
                          >
                            Mostrando 100 de {parsedPreview.data.length} registros válidos...
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-between items-center shrink-0 mt-2">
                  <div className="text-sm text-muted-foreground font-medium px-2">
                    Pronto para sincronizar{' '}
                    <strong className="text-foreground">{parsedPreview?.data.length}</strong>{' '}
                    registros encontrados.
                  </div>
                  <Button
                    onClick={handleImport}
                    disabled={isUploading || (!exactSync && parsedPreview.data.length === 0)}
                    size="lg"
                    className="gap-2 min-w-[200px]"
                  >
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {isUploading ? 'Salvando...' : 'Confirmar Importação'}
                  </Button>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12 animate-fade-in-up">
                <div className="h-20 w-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2 shadow-sm">
                  <CheckCircle2 className="h-10 w-10" />
                </div>
                <h3 className="text-2xl font-bold text-slate-800">
                  Importação Concluída com Sucesso!
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  A planilha de compras foi processada e salva no banco de dados. Os valores já
                  estão disponíveis para os fechamentos.
                </p>
                <Button onClick={() => setActiveTab('list')} className="mt-6 w-40" size="lg">
                  Ver Registros
                </Button>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
