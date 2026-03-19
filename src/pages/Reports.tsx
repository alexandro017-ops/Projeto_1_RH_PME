import { Bar, BarChart, CartesianGrid, XAxis, Tooltip as RechartsTooltip } from 'recharts'
import { PieChart, Download, ArrowDownToLine } from 'lucide-react'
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

const chartData = [
  { dept: 'TI', valor: 4500 },
  { dept: 'Vendas', valor: 2100 },
  { dept: 'RH', valor: 1200 },
  { dept: 'Financeiro', valor: 900 },
]

const calcData = [
  { emp: 'Ana Silva', base: 'R$ 4.500,00', desconto: 'R$ 270,00 (6%)', final: 'R$ 4.230,00' },
  { emp: 'Carlos Souza', base: 'R$ 7.200,00', desconto: 'R$ 432,00 (6%)', final: 'R$ 6.768,00' },
]

const chartConfig = { valor: { label: 'Reembolso (R$)', color: 'hsl(var(--primary))' } }

export default function Reports() {
  const { toast } = useToast()

  const handleExport = (system: string) => {
    toast({
      title: 'Exportação Iniciada',
      description: `Gerando arquivo compatível com ${system}...`,
    })

    const csvContent =
      'Matrícula;Nome;Valor Processado;Sistema\n001;Ana Silva;4230.00;' +
      system +
      '\n002;Carlos Souza;6768.00;' +
      system
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `integracao_${system.replace(/ /g, '_').toLowerCase()}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col print:space-y-0 print:block">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0 print:hidden">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Relatórios de Integração</h1>
          <p className="text-muted-foreground">
            Análise financeira e exportação para sistemas de folha.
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
        defaultValue="reembolsos"
        className="w-full flex-1 flex flex-col min-h-0 print:min-h-full print:block"
      >
        <TabsList className="grid w-full max-w-2xl grid-cols-3 mb-6 shrink-0 print:hidden">
          <TabsTrigger value="reembolsos">Reembolsos por Depto</TabsTrigger>
          <TabsTrigger value="memoria">Memória de VT/VR</TabsTrigger>
          <TabsTrigger value="rescisao">Memória de Rescisão</TabsTrigger>
        </TabsList>

        <TabsContent value="reembolsos" className="space-y-6 flex-1 print:hidden">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5 text-primary" /> Devoluções e Reembolsos
              </CardTitle>
              <CardDescription>Valores acumulados no mês atual por departamento.</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-[300px] w-full">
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

        <TabsContent value="memoria" className="flex-1 print:hidden">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Memória de Cálculo - Vale Transporte</CardTitle>
              <CardDescription>Detalhamento de descontos do mês vigente.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="pl-6">Colaborador</TableHead>
                    <TableHead>Salário Base</TableHead>
                    <TableHead>Desconto VT</TableHead>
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

        <TabsContent value="rescisao" className="flex-1 min-h-0 print:block">
          <RescisaoReport />
        </TabsContent>
      </Tabs>
    </div>
  )
}
