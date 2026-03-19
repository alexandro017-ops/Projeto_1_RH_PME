import { useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Info } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { calculateProportionalSalary } from '@/lib/utils'

export function IntegracaoVTVRReport() {
  const { employees, benefitPurchases } = useHrStore()

  const reportData = useMemo(() => {
    return employees
      .filter((e) => e.status === 'Ativo')
      .map((emp) => {
        const baseSalary = emp.salary || 0
        const propSalary = calculateProportionalSalary(baseSalary, emp.hireDate)
        const cap6 = propSalary * 0.06

        const empPurchases = benefitPurchases.filter((p) => p.matricula === emp.matricula)

        let vtPurchase = empPurchases
          .filter((p) => p.category.toLowerCase().includes('transporte'))
          .reduce((a, b) => a + b.purchaseValue, 0)
        if (empPurchases.length === 0) {
          vtPurchase = emp.vtTipo === 'Mensal' ? emp.vtMensal || 0 : (emp.vtDiario || 0) * 22
        }

        // Desconto Final Rule: if Cap > Purchase => Purchase, else Cap
        const finalDiscountVT =
          emp.descontoVtCalculado !== undefined
            ? emp.descontoVtCalculado
            : Math.min(vtPurchase, cap6)

        let vrPurchase = empPurchases
          .filter(
            (p) =>
              p.category.toLowerCase().includes('refeição') ||
              p.category.toLowerCase().includes('alimentação'),
          )
          .reduce((a, b) => a + b.purchaseValue, 0)
        if (empPurchases.length === 0)
          vrPurchase = emp.vrTipo === 'Mensal' ? emp.vrMensal || 0 : (emp.vrDiario || 0) * 22

        const descVRVA = emp.descontoVrVa !== undefined ? emp.descontoVrVa : vrPurchase * 0.138

        let descSaude = 0
        if (emp.descontoPlanoSaude !== undefined) {
          descSaude = emp.descontoPlanoSaude
        } else if (emp.hasHealthPlan) {
          const val = emp.healthPlanDiscountValue || 0
          if (emp.healthPlanDiscountType === 'Valor' || emp.healthPlanDiscountType === 'Valor Fixo')
            descSaude = val
          else if (emp.healthPlanDiscountType === 'Percentual') descSaude = 350 * (val / 100)
          else if (emp.healthPlanDiscountType === 'Percentual do Salário')
            descSaude = propSalary * (val / 100)
        }

        return {
          emp,
          baseSalary,
          propSalary,
          vtPurchase,
          vrPurchase,
          cap6,
          finalDiscountVT,
          descVRVA,
          descSaude,
          emprestimos: emp.emprestimos || 0,
          fretado: emp.fretado || 0,
        }
      })
  }, [employees, benefitPurchases])

  return (
    <Card className="shadow-sm border-border/60">
      <CardHeader className="pb-3 border-b bg-muted/10 shrink-0">
        <CardTitle className="text-lg">Memória de Integração: Benefícios e Descontos</CardTitle>
        <CardDescription>
          Visão completa de descontos, incluindo cálculo dinâmico de Desconto VT (teto de 6% vs
          Valor Comprado).
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-auto">
        <div className="p-4 shrink-0 border-b">
          <Alert className="bg-indigo-50 border-indigo-100 text-indigo-800 p-3">
            <Info className="h-4 w-4 text-indigo-600" />
            <AlertDescription className="text-xs">
              <strong>Lógica Desconto VT:</strong> Compara-se o Valor Comprado com o Teto
              Proporcional (6%). O valor retido é sempre o menor entre os dois. Valores importados
              via auditoria sobrepõem as estimativas de sistema.
            </AlertDescription>
          </Alert>
        </div>
        <Table className="relative min-w-max">
          <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
            <TableRow>
              <TableHead className="pl-6">Colaborador</TableHead>
              <TableHead>Escala</TableHead>
              <TableHead className="text-right">Salário Base</TableHead>
              <TableHead className="text-right bg-muted/30">Compra VT</TableHead>
              <TableHead className="text-right bg-muted/30">Compra VR</TableHead>
              <TableHead className="text-right bg-muted/30">Teto VT (6%)</TableHead>
              <TableHead className="text-right font-bold text-destructive">Desconto VT</TableHead>
              <TableHead className="text-right">Desconto VR/VA</TableHead>
              <TableHead className="text-right">Plano Saúde/Odonto</TableHead>
              <TableHead className="text-right">Empréstimos</TableHead>
              <TableHead className="text-right pr-6">Fretado</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reportData.map((row) => (
              <TableRow key={row.emp.id} className="hover:bg-muted/30">
                <TableCell className="pl-6 font-medium">
                  {row.emp.name}
                  <div className="text-[10px] text-muted-foreground">{row.emp.department}</div>
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {row.emp.escala || '-'}
                </TableCell>
                <TableCell className="text-right">
                  R$ {row.baseSalary.toFixed(2)}
                  {row.propSalary !== row.baseSalary && (
                    <div className="text-[10px] text-amber-600">
                      Prop: R$ {row.propSalary.toFixed(2)}
                    </div>
                  )}
                </TableCell>
                <TableCell className="text-right bg-muted/10 text-muted-foreground">
                  R$ {row.vtPurchase.toFixed(2)}
                </TableCell>
                <TableCell className="text-right bg-muted/10 text-muted-foreground">
                  R$ {row.vrPurchase.toFixed(2)}
                </TableCell>
                <TableCell className="text-right bg-muted/10 text-muted-foreground">
                  R$ {row.cap6.toFixed(2)}
                </TableCell>
                <TableCell className="text-right font-bold text-destructive">
                  R$ {row.finalDiscountVT.toFixed(2)}
                </TableCell>
                <TableCell className="text-right text-destructive">
                  {row.descVRVA > 0 ? (
                    <span className={row.emp.descontoVrVa !== undefined ? 'font-bold' : ''}>
                      R$ {row.descVRVA.toFixed(2)}
                    </span>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-right text-destructive">
                  {row.descSaude > 0 ? (
                    <span className={row.emp.descontoPlanoSaude !== undefined ? 'font-bold' : ''}>
                      R$ {row.descSaude.toFixed(2)}
                    </span>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-right text-destructive">
                  {row.emprestimos > 0 ? (
                    <span className="font-bold">R$ {row.emprestimos.toFixed(2)}</span>
                  ) : (
                    '-'
                  )}
                </TableCell>
                <TableCell className="text-right pr-6 text-destructive">
                  {row.fretado > 0 ? (
                    <span className="font-bold">R$ {row.fretado.toFixed(2)}</span>
                  ) : (
                    '-'
                  )}
                </TableCell>
              </TableRow>
            ))}
            {reportData.length === 0 && (
              <TableRow>
                <TableCell colSpan={11} className="h-32 text-center text-muted-foreground">
                  Nenhum colaborador ativo para calcular.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
