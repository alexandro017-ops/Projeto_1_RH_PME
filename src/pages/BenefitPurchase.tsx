import { useState, useMemo } from 'react'
import { Search, ShoppingCart, Calculator, AlertCircle, RefreshCw } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'

export default function BenefitPurchase() {
  const { employees, addActivity, benefitPurchases } = useHrStore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [diasUteis, setDiasUteis] = useState(22)

  const activeEmployees = useMemo(() => employees.filter((e) => e.status === 'Ativo'), [employees])

  const filteredData = activeEmployees.filter(
    (emp) =>
      emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.matricula.includes(searchTerm),
  )

  const handleProcessPurchase = () => {
    toast({
      title: 'Compra Processada',
      description:
        'Cálculos de benefícios e estimativas de desconto gerados com sucesso baseados nas planilhas importadas e regras ativas.',
    })
    addActivity({
      title: 'Fechamento de Benefícios',
      description: 'Cálculo de compra de benefícios finalizado.',
      timestamp: 'Agora',
      icon: 'heart',
    })
  }

  // Params defined by Customer Rules (Mocked based on Prompt)
  const VR_DISCOUNT_PERCENT = 0.138 // 13.8% sobre a compra do VR
  const VT_DISCOUNT_PERCENT = 0.06 // 6% sobre o salário (ou salário proporcional)

  const currentYear = new Date().getFullYear()
  const currentMonth = new Date().getMonth()

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Compra de Benefícios & Descontos</h1>
          <p className="text-muted-foreground">
            Cálculo automatizado do motor de integração. VR (13.8% do valor comprado) e VT (6% do
            salário proporcional).
          </p>
        </div>
        <Button onClick={handleProcessPurchase} className="gap-2 bg-indigo-600 hover:bg-indigo-700">
          <RefreshCw className="h-4 w-4" /> Processar Descontos
        </Button>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20 flex-wrap">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador ou matrícula..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 bg-background border px-3 py-1.5 rounded-md">
            <Calculator className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm font-medium">Dias Úteis Padrão:</span>
            <Input
              type="number"
              className="w-16 h-7 text-center px-1"
              value={diasUteis}
              onChange={(e) => setDiasUteis(Number(e.target.value))}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative min-w-full">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead className="text-right">VR Compra / Desc (13.8%)</TableHead>
                <TableHead className="text-right">VT Compra / Desc (6% Salário)</TableHead>
                <TableHead className="text-right">Saúde / Desc</TableHead>
                <TableHead className="text-right bg-muted/30">Custo Compra Total</TableHead>
                <TableHead className="text-right bg-muted/30">Total Descontos (Folha)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((emp) => {
                const hireDate = new Date(emp.hireDate)
                let salaryBase = emp.salary || 0
                let isProportional = false

                // Proportional Salary Logic for VT 6% calculation
                if (
                  hireDate.getFullYear() === currentYear &&
                  hireDate.getMonth() === currentMonth
                ) {
                  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
                  const daysWorked = daysInMonth - hireDate.getDate() + 1
                  salaryBase = ((emp.salary || 0) / 30) * daysWorked
                  isProportional = true
                }

                // Get Imported Purchases from Store
                const empPurchases = benefitPurchases.filter((p) => p.matricula === emp.matricula)

                let vtPurchase = empPurchases
                  .filter((p) => p.category.toLowerCase().includes('transporte'))
                  .reduce((acc, curr) => acc + curr.purchaseValue, 0)
                let vrPurchase = empPurchases
                  .filter(
                    (p) =>
                      p.category.toLowerCase().includes('refeição') ||
                      p.category.toLowerCase().includes('alimentação'),
                  )
                  .reduce((acc, curr) => acc + curr.purchaseValue, 0)

                // Fallback to daily rates if no import exists for this employee to keep mock looking populated
                if (empPurchases.length === 0) {
                  vtPurchase = (emp.vtDiario || 0) * diasUteis
                  vrPurchase = (emp.vrDiario || 0) * diasUteis
                }

                const saudeCusto = emp.healthPlan ? 350 : 0
                const custoTotal = vtPurchase + vrPurchase + saudeCusto

                // Rule Engine: Automated Estimations
                // VR: Fixed percentage over the purchase value
                const descVr = vrPurchase * VR_DISCOUNT_PERCENT

                // VT: 6% over salary (proportional if applicable), capped at VT purchase value
                const maxDescVtAllowed = salaryBase * VT_DISCOUNT_PERCENT
                const descVt = Math.min(vtPurchase, maxDescVtAllowed)

                let descSaude = 0
                if (emp.healthPlanDiscountType === 'Valor')
                  descSaude = emp.healthPlanDiscountValue || 0
                else if (emp.healthPlanDiscountType === 'Percentual')
                  descSaude = saudeCusto * ((emp.healthPlanDiscountValue || 0) / 100)

                const descontoEstimadoTotal = descVr + descVt + descSaude
                const isImported = empPurchases.length > 0

                return (
                  <TableRow key={emp.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-medium flex items-center gap-2">
                        {emp.name}
                        {isProportional && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 border-amber-300 text-amber-600 bg-amber-50"
                            title="Salário proporcional (Admissão no mês)"
                          >
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Prop. Salário
                          </Badge>
                        )}
                        {isImported && (
                          <Badge className="text-[10px] h-5 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 border-none">
                            Importado
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Mat: {emp.matricula} • Base Calc: R$ {salaryBase.toFixed(2)}{' '}
                        {isProportional ? '(Prop)' : ''}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="font-medium text-emerald-600">R$ {vrPurchase.toFixed(2)}</div>
                      <div className="text-xs text-destructive">- R$ {descVr.toFixed(2)}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="font-medium">R$ {vtPurchase.toFixed(2)}</div>
                      <div className="text-xs text-destructive">- R$ {descVt.toFixed(2)}</div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="font-medium text-sm">
                        {emp.healthPlan ? `R$ ${saudeCusto.toFixed(2)}` : '-'}
                      </div>
                      {emp.healthPlan && (
                        <div className="text-xs text-destructive">- R$ {descSaude.toFixed(2)}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold bg-muted/10 text-primary">
                      R$ {custoTotal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-destructive bg-muted/10">
                      - R$ {descontoEstimadoTotal.toFixed(2)}
                    </TableCell>
                  </TableRow>
                )
              })}
              {filteredData.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Nenhum colaborador elegível encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
