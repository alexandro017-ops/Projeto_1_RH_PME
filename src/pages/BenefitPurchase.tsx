import { useState, useMemo } from 'react'
import { Search, Calculator, AlertCircle, RefreshCw } from 'lucide-react'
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
import { calculateProportionalSalary } from '@/lib/utils'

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
      description: 'Cálculos gerados com base no salário proporcional e regras ativas.',
    })
    addActivity({
      title: 'Fechamento de Benefícios',
      description: 'Cálculo de compra finalizado.',
      timestamp: 'Agora',
      icon: 'heart',
    })
  }

  const VR_DISCOUNT_PERCENT = 0.138
  const VT_DISCOUNT_PERCENT = 0.06

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Compra de Benefícios & Descontos</h1>
          <p className="text-muted-foreground">
            Cálculo automatizado considerando admissões proporcionais.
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
              placeholder="Buscar..."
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
                <TableHead className="text-right">VR Compra / Desc</TableHead>
                <TableHead className="text-right">VT Compra / Desc</TableHead>
                <TableHead className="text-right">Saúde Desc</TableHead>
                <TableHead className="text-right bg-muted/30">Custo Total</TableHead>
                <TableHead className="text-right bg-muted/30">Total Desc (Folha)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((emp) => {
                const salaryBase = calculateProportionalSalary(emp.salary || 0, emp.hireDate)
                const isProportional = salaryBase !== emp.salary && salaryBase > 0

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

                if (empPurchases.length === 0) {
                  vtPurchase =
                    emp.vtTipo === 'Mensal' ? emp.vtMensal || 0 : (emp.vtDiario || 0) * diasUteis
                  vrPurchase =
                    emp.vrTipo === 'Mensal' ? emp.vrMensal || 0 : (emp.vrDiario || 0) * diasUteis
                }

                const saudeCusto = emp.hasHealthPlan ? 350 : 0
                const custoTotal = vtPurchase + vrPurchase + saudeCusto

                const descVr = vrPurchase * VR_DISCOUNT_PERCENT
                const descVt = Math.min(vtPurchase, salaryBase * VT_DISCOUNT_PERCENT)

                let descSaude = 0
                if (emp.hasHealthPlan) {
                  if (
                    emp.healthPlanDiscountType === 'Valor' ||
                    emp.healthPlanDiscountType === 'Valor Fixo'
                  )
                    descSaude = emp.healthPlanDiscountValue || 0
                  else if (emp.healthPlanDiscountType === 'Percentual')
                    descSaude = saudeCusto * ((emp.healthPlanDiscountValue || 0) / 100)
                  else if (emp.healthPlanDiscountType === 'Percentual do Salário')
                    descSaude = salaryBase * ((emp.healthPlanDiscountValue || 0) / 100)
                }

                const totalDesc = descVr + descVt + descSaude

                return (
                  <TableRow key={emp.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-medium flex items-center gap-2">
                        {emp.name}
                        {isProportional && (
                          <Badge
                            variant="outline"
                            className="text-[10px] h-5 border-amber-300 text-amber-600 bg-amber-50"
                            title="Salário proporcional"
                          >
                            <AlertCircle className="w-3 h-3 mr-1" />
                            Prop. Salário
                          </Badge>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground mt-0.5">
                        Mat: {emp.matricula} • Base: R$ {salaryBase.toFixed(2)}{' '}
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
                      <div className="font-medium text-sm">-</div>
                      {emp.hasHealthPlan && (
                        <div className="text-xs text-destructive">- R$ {descSaude.toFixed(2)}</div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold bg-muted/10 text-primary">
                      R$ {custoTotal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-bold text-destructive bg-muted/10">
                      - R$ {totalDesc.toFixed(2)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
