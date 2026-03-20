import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { FileText, Info } from 'lucide-react'
import { useToast } from '@/hooks/use-toast'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import useHrStore from '@/stores/useHrStore'

export function RescisaoReport() {
  const { toast } = useToast()
  const { frequencies, employees, benefitPurchases } = useHrStore()

  const [selectedEmpId, setSelectedEmpId] = useState<string>(employees[0]?.id || '')
  const [selectedCompetence, setSelectedCompetence] = useState<string>('Todas')

  const empInfo = employees.find((e) => e.id === selectedEmpId) || employees[0]

  const empFreqs = frequencies.filter((f) => f.employeeId === empInfo?.id)
  const latestFreq = empFreqs.length > 0 ? empFreqs[empFreqs.length - 1] : null

  const empName = empInfo ? empInfo.name.toUpperCase() : 'NENHUM REGISTRO DE COLABORADOR'
  const matricula = empInfo?.matricula || '---'
  const integratedDaysWorked = latestFreq?.daysWorked || 0

  const availableCompetences = Array.from(
    new Set(benefitPurchases.map((p) => p.competence).filter(Boolean)),
  ) as string[]

  const empPurchases = benefitPurchases.filter((p) => {
    if (p.matricula !== empInfo?.matricula) return false
    if (selectedCompetence !== 'Todas' && p.competence !== selectedCompetence) return false
    return true
  })

  const totalVR = empPurchases
    .filter(
      (p) =>
        p.category.toLowerCase().includes('refeição') ||
        p.category.toLowerCase().includes('alimentação'),
    )
    .reduce((sum, p) => sum + p.purchaseValue, 0)

  const totalVT = empPurchases
    .filter((p) => p.category.toLowerCase().includes('transporte'))
    .reduce((sum, p) => sum + p.purchaseValue, 0)

  const diasVrVt = integratedDaysWorked
  const devolucaoVt = diasVrVt > 20 ? -(diasVrVt - 20) : 20 - diasVrVt

  const handleExportPDF = () => {
    toast({
      title: 'PDF Gerado',
      description: 'A Memória de Cálculo foi preparada para impressão e exportação.',
    })
    setTimeout(() => window.print(), 500)
  }

  return (
    <Card className="shadow-sm overflow-hidden h-full flex flex-col print:border-none print:shadow-none bg-white">
      <div className="p-4 border-b flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-muted/20 print:hidden shrink-0">
        <div className="flex flex-col xl:flex-row items-start xl:items-center gap-4 w-full lg:w-auto">
          <div>
            <h2 className="font-semibold text-lg">Memória de Rescisão</h2>
            <p className="text-xs text-muted-foreground">
              Alimentado automaticamente pelos Dias Trabalhados e Histórico de Compras.
            </p>
          </div>
          <div className="xl:ml-4 flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full xl:w-auto">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium shrink-0">Colaborador:</span>
              <Select value={selectedEmpId} onValueChange={setSelectedEmpId}>
                <SelectTrigger className="w-[280px] bg-background">
                  <SelectValue placeholder="Selecione o colaborador" />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name} ({e.matricula})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm font-medium shrink-0">Competência:</span>
              <Select value={selectedCompetence} onValueChange={setSelectedCompetence}>
                <SelectTrigger className="w-[140px] bg-background">
                  <SelectValue placeholder="Período" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Todas">Todas</SelectItem>
                  {availableCompetences.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
        <Button
          onClick={handleExportPDF}
          size="sm"
          className="gap-2 bg-slate-800 text-white hover:bg-slate-700 shrink-0"
        >
          <FileText className="h-4 w-4" /> Imprimir Relatório
        </Button>
      </div>

      <CardContent className="p-6 overflow-auto flex-1 print:p-0 print:overflow-visible">
        {!latestFreq && (
          <Alert className="mb-4 bg-amber-50 text-amber-800 border-amber-200 print:hidden">
            <Info className="h-4 w-4 text-amber-600" />
            <AlertDescription>
              Nenhum lançamento de frequência encontrado para {empInfo?.name}. Vá em{' '}
              <b>Lançamento de Frequência</b> e insira os Dias Trabalhados para este colaborador
              para alimentar a memória.
            </AlertDescription>
          </Alert>
        )}
        <div className="min-w-[1100px] border p-2 rounded-sm bg-white text-black print:min-w-0 print:w-full print:border-none">
          <h2 className="text-center font-bold text-base mb-6 underline underline-offset-4 uppercase tracking-widest mt-2">
            Memória de Cálculo - Benefícios/Horas (Integração Lançamentos)
          </h2>
          <div className="flex justify-between text-xs mb-6 font-semibold px-4">
            <div className="space-y-0.5">
              <p>
                <span className="w-24 inline-block font-normal">Colaborador:</span>{' '}
                <span className="underline">{empName}</span>
              </p>
              <p>
                <span className="w-24 inline-block font-normal">Matrícula:</span> {matricula}
              </p>
            </div>
            <div className="space-y-0.5">
              <p>
                <span className="w-20 inline-block font-normal">Admissão:</span>{' '}
                {empInfo?.hireDate ? new Date(empInfo.hireDate).toLocaleDateString('pt-BR') : '---'}
              </p>
              <p>
                <span className="w-20 inline-block font-normal">Demissão:</span>{' '}
                {empInfo?.dismissalDate
                  ? new Date(empInfo.dismissalDate).toLocaleDateString('pt-BR')
                  : 'Em Processamento'}
              </p>
            </div>
            <div className="space-y-0.5">
              <p>
                <span className="w-20 inline-block font-normal">Empresa:</span> DEMO RH PME
              </p>
              <p>
                <span className="w-20 inline-block font-normal">Modalidade:</span> CLT
              </p>
            </div>
          </div>

          <div className="border border-black rounded-none overflow-hidden mb-6">
            <Table className="text-[10px] text-black">
              <TableHeader className="bg-gray-200">
                <TableRow className="border-black hover:bg-gray-200">
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    MÊS
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    PERIODO
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    COMPRA - VR
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    COMPRA - VT
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8 px-1 bg-yellow-100">
                    DIAS
                    <br />
                    TRABALHADOS VR
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8 px-1 bg-yellow-100">
                    DIAS
                    <br />
                    TRABALHADOS VT
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8 px-1">
                    DEVOLUÇÃO /<br />
                    REEMBOLSO VR
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8 px-1">
                    DEVOLUÇÃO /<br />
                    REEMBOLSO VT
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    ADC NOT - 30%
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    HORAS - 100%
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    HORAS - 50%
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    HORAS - 60%
                  </TableHead>
                  <TableHead className="text-center border-r border-black font-bold text-black h-8">
                    ATRASO
                  </TableHead>
                  <TableHead className="text-center font-bold text-black h-8">OBS:</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow className="border-b border-gray-300 hover:bg-transparent">
                  <TableCell className="text-center border-r border-gray-300 py-1.5">
                    Atual
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5">
                    {latestFreq
                      ? `${new Date(latestFreq.startDate).toLocaleDateString('pt-BR')} - ${new Date(latestFreq.endDate).toLocaleDateString('pt-BR')}`
                      : '-'}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5 font-bold text-primary">
                    R$ {totalVR.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5 font-bold text-primary">
                    R$ {totalVT.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5 text-blue-600 font-bold bg-yellow-50">
                    {diasVrVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5 text-blue-600 font-bold bg-yellow-50">
                    {diasVrVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-1.5">0</TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    {devolucaoVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    7:01:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    14:35:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    0:51:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    0:00:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 bg-gray-200 py-1.5">
                    0:24:00
                  </TableCell>
                  <TableCell className="text-center bg-gray-200 py-1.5">FOPAG ATUAL</TableCell>
                </TableRow>

                <TableRow className="font-bold hover:bg-transparent">
                  <TableCell colSpan={2} className="text-center border-r border-gray-300 py-2">
                    TOTAIS
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    R$ {totalVR.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    R$ {totalVT.toFixed(2)}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2 text-blue-600">
                    {diasVrVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2 text-blue-600">
                    {diasVrVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">0</TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    {devolucaoVt}
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    7:01:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    14:35:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    0:51:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    0:00:00
                  </TableCell>
                  <TableCell className="text-center border-r border-gray-300 py-2">
                    0:24:00
                  </TableCell>
                  <TableCell className="text-center py-2"></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>

          <div className="grid grid-cols-2 gap-8 px-4 mb-4">
            <div className="border border-black p-0 rounded-none">
              <div className="text-center text-[10px] font-bold py-1 border-b border-black">
                STATUS - BENEFÍCIOS
              </div>
              <div className="p-2 px-8 space-y-1 text-[11px] font-medium">
                <div className="flex justify-between border-b border-gray-300 pb-0.5">
                  <span>VR DIÁRIO</span>
                  <span>-</span>
                </div>
                <div className="flex justify-between border-b border-gray-300 pb-0.5">
                  <span>VT DIÁRIO</span>
                  <span>R$ 23,60</span>
                </div>
                <div className="pt-2">
                  <div className="grid grid-cols-[3fr_2fr_1fr_1fr] font-bold text-[10px] mb-0.5 text-red-600">
                    <div></div>
                    <div>FINAL</div>
                    <div></div>
                    <div></div>
                  </div>
                  <div className="grid grid-cols-[3fr_2fr_1fr_1fr] border-b border-black font-bold text-[11px] text-red-600 pb-0.5 items-center">
                    <div>REEMB. FOPAG VT</div>
                    <div>R$ {Math.max(0, devolucaoVt * 23.6).toFixed(2)}</div>
                    <div className="text-center">{Math.max(0, devolucaoVt)}</div>
                    <div className="text-right text-black font-normal">Dia(s)</div>
                  </div>
                  <div className="grid grid-cols-[3fr_2fr_1fr_1fr] font-bold text-[11px] pt-0.5 items-center">
                    <div>DEV. FINAL VT</div>
                    <div>R$ {Math.abs(Math.min(0, devolucaoVt * 23.6)).toFixed(2)}</div>
                    <div className="text-center">{Math.abs(Math.min(0, devolucaoVt))}</div>
                    <div className="text-right font-normal">Dia(s)</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="border border-black p-0 rounded-none flex flex-col max-h-[160px]">
              <div className="text-center text-[10px] font-bold py-1 border-b border-black">
                INFORMAÇÕES COMPLEMENTARES
              </div>
              <div className="p-4 flex-1 flex flex-col justify-center items-center text-[11px] text-center space-y-1 uppercase font-medium">
                {latestFreq ? (
                  <p className="text-blue-600">
                    DADOS DE FREQUÊNCIA INTEGRADOS COM SUCESSO A PARTIR DE {empName}
                  </p>
                ) : (
                  <p className="text-destructive">LANCAMENTO DE FREQUENCIA PENDENTE</p>
                )}
                {empPurchases.length > 0 ? (
                  <p className="text-emerald-600">
                    HISTÓRICO DE COMPRAS INTEGRADO ({selectedCompetence})
                  </p>
                ) : (
                  <p className="text-amber-600">HISTÓRICO DE COMPRAS NÃO ENCONTRADO</p>
                )}
                <p>REGISTRO GERADO PELO SISTEMA DE CÁLCULO</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
