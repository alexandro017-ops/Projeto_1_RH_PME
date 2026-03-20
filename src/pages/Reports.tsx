import { Bar, BarChart, CartesianGrid, XAxis, Tooltip as RechartsTooltip } from 'recharts'
import { PieChart, Download, ArrowDownToLine, Users, Repeat } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { RescisaoReport } from './reports/RescisaoReport'
import { CargosSalariosReport } from './reports/CargosSalariosReport'
import { DevolucaoReembolsoReport } from './reports/DevolucaoReembolsoReport'
import { IntegracaoVTVRReport } from './reports/IntegracaoVTVRReport'
import { AuditImportModal } from './reports/AuditImportModal'
import { calculateProportionalSalary } from '@/lib/utils'

const chartData = [
  { dept: 'TI', valor: 4500 },
  { dept: 'Vendas', valor: 2100 },
  { dept: 'RH', valor: 1200 },
  { dept: 'Financeiro', valor: 900 },
]

const chartConfig = { valor: { label: 'Reembolso (R$)', color: 'hsl(var(--primary))' } }

export default function Reports() {
  const { toast } = useToast()
  const { employees, frequencies, benefitPurchases } = useHrStore()

  // Safely fallback to empty arrays and use optional chaining to prevent runtime crashes
  const safeEmployees = employees || []
  const safeFrequencies = frequencies || []
  const safeBenefitPurchases = benefitPurchases || []

  const totalActive = safeEmployees.filter((e) => e?.status === 'Ativo').length
  const totalTerminated = safeEmployees.filter((e) => e?.status === 'Inativo').length
  const totalVacation = safeFrequencies.filter(
    (f) => f?.reason === 'Férias' && f?.status === 'Aprovado',
  ).length

  const handleExport = (system: string) => {
    toast({
      title: 'Exportação Iniciada',
      description: `Gerando arquivo compatível com ${system} incluindo Compra VR e cálculos proporcionais...`,
    })

    const rows = safeEmployees
      .filter((e) => e?.status === 'Ativo')
      .map((emp) => {
        const baseSalary = emp?.salary || 0
        const propSalary = calculateProportionalSalary(baseSalary, emp?.hireDate || '')
        const cap6 = propSalary * 0.06

        const empPurchases = safeBenefitPurchases.filter((p) => p?.matricula === emp?.matricula)

        let vtPurchase = empPurchases
          .filter((p) => p?.category?.toLowerCase()?.includes('transporte'))
          .reduce((a, b) => a + (b?.purchaseValue || 0), 0)
        if (empPurchases.length === 0) {
          vtPurchase = emp?.vtTipo === 'Mensal' ? emp?.vtMensal || 0 : (emp?.vtDiario || 0) * 22
        }

        const finalDiscountVT =
          emp?.descontoVtCalculado !== undefined
            ? emp.descontoVtCalculado
            : Math.min(vtPurchase, cap6)

        let vrPurchase = empPurchases
          .filter(
            (p) =>
              p?.category?.toLowerCase()?.includes('refeição') ||
              p?.category?.toLowerCase()?.includes('alimentação'),
          )
          .reduce((a, b) => a + (b?.purchaseValue || 0), 0)
        if (empPurchases.length === 0)
          vrPurchase = emp?.vrTipo === 'Mensal' ? emp?.vrMensal || 0 : (emp?.vrDiario || 0) * 22

        const descVRVA = emp?.descontoVrVa !== undefined ? emp.descontoVrVa : vrPurchase * 0.138

        return `${emp?.name || ''},${emp?.matricula || ''},${emp?.department || ''},${emp?.escala || '-'},${baseSalary.toFixed(2)},${vtPurchase.toFixed(2)},${vrPurchase.toFixed(2)},${cap6.toFixed(2)},${finalDiscountVT.toFixed(2)},${descVRVA.toFixed(2)}`
      })

    const csvContent =
      'Colaborador,Matricula,Departamento,Escala,Salario Base,Compra VT,Compra VR,Teto VT (6%),Desconto VT,Desconto VR/VA\n' +
      rows.join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute(
      'download',
      `integracao_beneficios_${system.toLowerCase().replace(' ', '_')}.csv`,
    )
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col print:space-y-0 print:block">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            Relatórios de Integração & Auditoria
          </h1>
          <p className="text-muted-foreground">
            Análise financeira, validação de regras e exportação para folha.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <AuditImportModal />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button className="gap-2">
                <Download className="h-4 w-4" /> Exportar Dados
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>Motor de Integração</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport('Domínio Sistemas')}>
                <ArrowDownToLine className="mr-2 h-4 w-4 text-muted-foreground" /> Domínio Sistemas
                (TXT)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('Totvs Protheus')}>
                <ArrowDownToLine className="mr-2 h-4 w-4 text-muted-foreground" /> Totvs Protheus
                (CSV)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('Senior Sistemas')}>
                <ArrowDownToLine className="mr-2 h-4 w-4 text-muted-foreground" /> Senior Ronda
                (XLSX)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport('CSV Padrão')}>
                <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Layout Universal (CSV)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 shrink-0 print:hidden">
        <Card className="shadow-sm border-border/60">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground font-medium">
              Quantidade de Colaboradores Ativos
            </p>
            <p className="text-2xl font-bold text-emerald-600">{totalActive}</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border/60">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground font-medium">Quantidade de Desligados</p>
            <p className="text-2xl font-bold text-destructive">{totalTerminated}</p>
          </CardContent>
        </Card>
        <Card className="shadow-sm border-border/60">
          <CardContent className="p-4 flex flex-col items-center justify-center">
            <p className="text-sm text-muted-foreground font-medium">Colaboradores de Férias</p>
            <p className="text-2xl font-bold text-amber-500">{totalVacation}</p>
          </CardContent>
        </Card>
      </div>

      <Tabs
        defaultValue="integracao_beneficios"
        className="w-full flex-1 flex flex-col min-h-0 print:min-h-full print:block"
      >
        <div className="overflow-x-auto pb-2 shrink-0 print:hidden">
          <TabsList className="inline-flex min-w-max h-auto flex-wrap mb-2">
            <TabsTrigger value="integracao_beneficios" className="h-9 gap-2">
              <Repeat className="h-4 w-4" /> Devolução & Reembolso
            </TabsTrigger>
            <TabsTrigger value="cargos" className="h-9 gap-2">
              <Users className="h-4 w-4" /> Auditoria: Cargos e Salários
            </TabsTrigger>
            <TabsTrigger value="rescisao" className="h-9">
              Memória de Rescisão
            </TabsTrigger>
            <TabsTrigger value="memoria" className="h-9">
              Integração & Memória VT/VR
            </TabsTrigger>
            <TabsTrigger value="graficos" className="h-9">
              Gráficos de Consumo
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="integracao_beneficios" className="flex-1 min-h-0 print:block m-0">
          <DevolucaoReembolsoReport />
        </TabsContent>

        <TabsContent value="cargos" className="flex-1 min-h-0 print:block m-0">
          <CargosSalariosReport />
        </TabsContent>

        <TabsContent value="rescisao" className="flex-1 min-h-0 print:block m-0">
          <RescisaoReport />
        </TabsContent>

        <TabsContent value="memoria" className="flex-1 min-h-0 print:hidden m-0 flex flex-col">
          <IntegracaoVTVRReport />
        </TabsContent>

        <TabsContent value="graficos" className="flex-1 print:hidden m-0">
          <Card className="shadow-sm max-w-4xl">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-primary" /> Distribuição por Departamento
              </CardTitle>
              <CardDescription>Valores acumulados em reembolsos no mês atual.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[400px] w-full">
                <BarChart data={chartData} margin={{ top: 20, right: 0, left: 0, bottom: 0 }}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="hsl(var(--border))"
                  />
                  <XAxis
                    dataKey="dept"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={10}
                    fontSize={12}
                  />
                  <RechartsTooltip
                    content={<ChartTooltipContent />}
                    cursor={{ fill: 'hsl(var(--muted))' }}
                  />
                  <Bar dataKey="valor" fill="var(--color-valor)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
