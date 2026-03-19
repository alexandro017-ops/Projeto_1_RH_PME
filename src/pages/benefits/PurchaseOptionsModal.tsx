import { useState } from 'react'
import { UploadCloud, Loader2, CheckCircle2, AlertCircle, Trash2, ShoppingCart } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
import { cn, parseCSVLine } from '@/lib/utils'

export function PurchaseOptionsModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { benefitPurchases, deleteBenefitPurchase, importBenefitPurchases } = useHrStore()
  const { toast } = useToast()
  const [step, setStep] = useState<'input' | 'preview' | 'success'>('input')
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [exactSync, setExactSync] = useState(false)
  const [parsedPreview, setParsedPreview] = useState<{
    data: Partial<BenefitPurchaseRecord>[]
    errors: string[]
  } | null>(null)
  const [activeTab, setActiveTab] = useState('list')

  const handleAnalyze = () => {
    if (!pastedData.trim()) {
      return toast({ title: 'Aviso', description: 'Insira os dados.', variant: 'destructive' })
    }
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
      mat: headers.findIndex((h) => h.includes('mat')),
      nom: headers.findIndex((h) => h.includes('nome')),
      cat: headers.findIndex(
        (h) => h.includes('cat') || h.includes('beneficio') || h.includes('opcao'),
      ),
      dep: headers.findIndex((h) => h.includes('dep') || h.includes('setor')),
      val: headers.findIndex((h) => h.includes('valor') || h.includes('compra')),
      dat: headers.findIndex((h) => h.includes('data')),
      obs: headers.findIndex((h) => h.includes('obs')),
    }

    const data: Partial<BenefitPurchaseRecord>[] = []
    const errors: string[] = []

    for (let i = 1; i < validLines.length; i++) {
      const c = parseCSVLine(validLines[i], sep)
      if (!c.length) continue

      if (!c[id.mat] || !c[id.nom]) {
        if (c.join('').trim()) errors.push(`Linha ${i + 1}: Matrícula/Nome ausente.`)
        continue
      }

      let cat = id.cat !== -1 && c[id.cat] ? c[id.cat] : ''
      const cl = cat.toLowerCase()
      if (cl.includes('transporte')) cat = 'Vale Transporte'
      else if (cl.includes('refeicao') || cl.includes('refeição')) cat = 'Vale Refeição'
      else if (cl.includes('saude') || cl.includes('saúde')) cat = 'Plano de Saúde'
      else if (cl.includes('alimentacao') || cl.includes('alimentação')) cat = 'Vale Alimentação'
      else if (cl.includes('gympass')) cat = 'Gympass'
      else if (cat) cat = 'Outros'

      let val = 0
      if (id.val !== -1 && c[id.val]) {
        let s = c[id.val].replace(/R\$|\s/g, '')
        if (s.includes(',') && s.includes('.')) {
          s =
            s.lastIndexOf(',') > s.lastIndexOf('.')
              ? s.replace(/\./g, '').replace(',', '.')
              : s.replace(/,/g, '')
        } else {
          s = s.replace(',', '.')
        }
        val = parseFloat(s) || 0
      }

      data.push({
        matricula: c[id.mat],
        employeeName: c[id.nom],
        category: cat,
        departmentName: id.dep !== -1 && c[id.dep] ? c[id.dep] : 'Não informado',
        purchaseValue: val,
        purchaseDate:
          id.dat !== -1 && c[id.dat] ? c[id.dat] : new Date().toLocaleDateString('pt-BR'),
        observacoes: id.obs !== -1 && c[id.obs] ? c[id.obs] : undefined,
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
          parsedPreview.data as Omit<BenefitPurchaseRecord, 'id'>[],
          {
            date: new Date().toLocaleString('pt-BR'),
            type: 'Opções de Compra em Massa',
            status: 'Sucesso',
            fileName: 'importacao_opcoes_compra.csv',
            totalRecords: parsedPreview.data.length,
            records: parsedPreview.data.map((r) => ({
              employeeName: r.employeeName || '',
              matricula: r.matricula,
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
    }, 800)
  }

  const loadSample = () => {
    setPastedData(`Matricula\tNome\tCategoria\tDepartamento\tData\tValor\tObservações
EMP-001\tAna Silva\tVale Transporte\tTecnologia\t28/01/2026\t200,00\tMensalidade padrão
EMP-002\tCarlos Souza\t02.01.05.Vale Refeição\tRH\t28/01/2026\t500,50\t
EMP-003\tJoão Pedro\t\tFinanceiro\t28/01/2026\t150,00\tAjuste manual
EMP-004\tMariana Costa\tGympass\tVendas\t28/01/2026\t89,90\t`)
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
      <DialogContent className="max-w-5xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-2 shrink-0 bg-background z-10">
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" /> Opções de Compra
          </DialogTitle>
          <DialogDescription>
            Gerencie opções de compra vinculadas aos colaboradores ou importe dados em lote.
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
          <div className="px-6 border-b shrink-0 bg-background z-10">
            <TabsList className="mb-[-1px]">
              <TabsTrigger value="list">Registros Ativos</TabsTrigger>
              <TabsTrigger value="import">Importação em Massa</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="list" className="flex-1 p-0 m-0 overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
                <TableRow>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead>Data</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Obs</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {benefitPurchases.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="font-medium">{p.employeeName}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.matricula} • {p.departmentName}
                      </div>
                    </TableCell>
                    <TableCell>{p.category || 'Não definido'}</TableCell>
                    <TableCell>{p.purchaseDate}</TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {p.purchaseValue?.toFixed(2) || '0.00'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground truncate max-w-[150px]">
                      {p.observacoes || '-'}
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
                {benefitPurchases.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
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
                  <Label>Área de Transferência</Label>
                  <Button variant="secondary" size="sm" onClick={loadSample}>
                    Carregar Amostra
                  </Button>
                </div>
                <textarea
                  className="flex flex-1 min-h-[200px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono whitespace-pre resize-none"
                  value={pastedData}
                  onChange={(e) => setPastedData(e.target.value)}
                  placeholder="Cole os dados do Excel aqui (Matricula, Nome, Categoria, Departamento, Valor, Data, Observações)..."
                />
                <div className="flex items-center gap-2 mt-2 p-3 bg-muted/50 rounded-md border">
                  <Checkbox
                    id="exact-sync-purchases"
                    checked={exactSync}
                    onCheckedChange={(c) => setExactSync(c as boolean)}
                  />
                  <Label htmlFor="exact-sync-purchases" className="cursor-pointer leading-snug">
                    Sincronização Completa (Opções de compra e categorias não presentes nesta
                    planilha serão inativadas no sistema)
                  </Label>
                </div>
                <div className="flex justify-end mt-2">
                  <Button onClick={handleAnalyze} disabled={!pastedData.trim()}>
                    Analisar Dados
                  </Button>
                </div>
              </>
            )}

            {step === 'preview' && parsedPreview && (
              <div className="flex flex-col h-full gap-4">
                <div className="bg-muted p-4 rounded-md flex justify-between items-center shrink-0">
                  <div>
                    <h4 className="font-semibold">Pré-visualização</h4>
                    <p className="text-sm text-muted-foreground">
                      {parsedPreview.data.length} registros encontrados para importar.
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => setStep('input')}>
                    Voltar
                  </Button>
                </div>

                {parsedPreview.errors.length > 0 && (
                  <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm shrink-0">
                    <div className="font-bold flex items-center gap-2 mb-1">
                      <AlertCircle className="h-4 w-4" /> Alertas
                    </div>
                    <ul className="list-disc pl-5 max-h-20 overflow-auto">
                      {parsedPreview.errors.map((e, i) => (
                        <li key={i}>{e}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="border rounded-md flex-1 overflow-auto">
                  <Table>
                    <TableHeader className="bg-muted/50 sticky top-0 z-10">
                      <TableRow>
                        <TableHead>Matrícula</TableHead>
                        <TableHead>Nome</TableHead>
                        <TableHead>Categoria</TableHead>
                        <TableHead>Departamento</TableHead>
                        <TableHead className="text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {parsedPreview.data.map((emp, i) => (
                        <TableRow key={i}>
                          <TableCell className="font-medium text-xs">{emp.matricula}</TableCell>
                          <TableCell className="text-sm">{emp.employeeName}</TableCell>
                          <TableCell>
                            <Select
                              value={emp.category || ''}
                              onValueChange={(val) => {
                                const newData = [...parsedPreview.data]
                                newData[i].category = val
                                setParsedPreview({ ...parsedPreview, data: newData })
                              }}
                            >
                              <SelectTrigger className="w-[160px] h-8 text-xs">
                                <SelectValue placeholder="Selecione..." />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="Vale Transporte">Vale Transporte</SelectItem>
                                <SelectItem value="Vale Refeição">Vale Refeição</SelectItem>
                                <SelectItem value="Vale Alimentação">Vale Alimentação</SelectItem>
                                <SelectItem value="Plano de Saúde">Plano de Saúde</SelectItem>
                                <SelectItem value="Gympass">Gympass</SelectItem>
                                <SelectItem value="Outros">Outros</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground truncate max-w-[120px]">
                            {emp.departmentName}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            R$ {emp.purchaseValue?.toFixed(2) || '0.00'}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
                <div className="flex justify-end shrink-0 mt-2">
                  <Button
                    onClick={handleImport}
                    disabled={isUploading || parsedPreview.data.length === 0}
                  >
                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                    Confirmar Importação
                  </Button>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4 py-12">
                <div className="h-16 w-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-2">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-bold">Importação Concluída</h3>
                <p className="text-muted-foreground">
                  As opções de compra foram salvas com sucesso.
                </p>
                <Button onClick={() => setActiveTab('list')} className="mt-4">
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
