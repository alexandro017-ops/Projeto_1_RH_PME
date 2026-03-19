import { Bar, BarChart, CartesianGrid, XAxis, Tooltip as RechartsTooltip } from 'recharts'
import { PieChart, Download, ArrowDownToLine, Users, Repeat } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChartContainer, ChartTooltipContent } from '@/components/ui/chart'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useToast } from '@/hooks/use-toast'
import { RescisaoReport } from './reports/RescisaoReport'
import { CargosSalariosReport } from './reports/CargosSalariosReport'
import { DevolucaoReembolsoReport } from './reports/DevolucaoReembolsoReport'

const chartData = [
  { dept: 'TI', valor: 4500 },
  { dept: 'Vendas', valor: 2100 },
  { dept: 'RH', valor: 1200 },
  { dept: 'Financeiro', valor: 900 },
]

const calcData = [
  { emp: 'Ana Silva', base: 'R$ 6.500,00', desconto: 'R$ 390,00 (6%)', final: 'R$ 6.110,00' },
  { emp: 'Carlos Souza', base: 'R$ 8.200,00', desconto: 'R$ 492,00 (6%)', final: 'R$ 7.708,00' },
]

const chartConfig = { valor: { label: 'Reembolso (R$)', color: 'hsl(var(--primary))' } }

export default function Reports() {
  const { toast } = useToast()

  const handleExport = (system: string) => {
    toast({
      title: 'Exportação Iniciada',
      description: `Gerando arquivo compatível com ${system}...`,
    })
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
              <ArrowDownToLine className="mr-2 h-4 w-4 text-muted-foreground" /> Senior Ronda (XLSX)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => handleExport('CSV Padrão')}>
              <Download className="mr-2 h-4 w-4 text-muted-foreground" /> Layout Universal (CSV)
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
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
              Memória de VT/VR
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

        <TabsContent value="memoria" className="flex-1 print:hidden m-0">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Memória de Cálculo Genérica - Vale Transporte</CardTitle>
              <CardDescription>Detalhamento de descontos projetados.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="pl-6">Colaborador</TableHead>
                    <TableHead>Salário Base</TableHead>
                    <TableHead>Desconto VT (Max 6%)</TableHead>
                    <TableHead className="text-right pr-6">Líquido Estimado</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {calcData.map((row, i) => (
                    <TableRow key={i}>
                      <TableCell className="pl-6 font-medium">{row.emp}</TableCell>
                      <TableCell>{row.base}</TableCell>
                      <TableCell className="text-destructive">{row.desconto}</TableCell>
                      <TableCell className="text-right pr-6 font-semibold">{row.final}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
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
