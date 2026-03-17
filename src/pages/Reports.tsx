import {
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
} from 'recharts'
import { PieChart, Download } from 'lucide-react'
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

const chartConfig = {
  valor: { label: 'Reembolso (R$)', color: 'hsl(var(--primary))' },
}

export default function Reports() {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Relatórios</h1>
          <p className="text-muted-foreground">Análise financeira e memória de cálculos.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Excel
          </Button>
          <Button>
            <Download className="mr-2 h-4 w-4" /> PDF
          </Button>
        </div>
      </div>

      <Tabs defaultValue="reembolsos" className="w-full">
        <TabsList className="grid w-full max-w-md grid-cols-2 mb-6">
          <TabsTrigger value="reembolsos">Reembolsos por Depto</TabsTrigger>
          <TabsTrigger value="memoria">Memória de Cálculo</TabsTrigger>
        </TabsList>

        <TabsContent value="reembolsos" className="space-y-6">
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

        <TabsContent value="memoria">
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
      </Tabs>
    </div>
  )
}
