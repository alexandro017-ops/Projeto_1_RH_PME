import { useState, useMemo } from 'react'
import { Search, ShoppingCart, Calculator } from 'lucide-react'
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
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'

export default function BenefitPurchase() {
  const { employees, addActivity } = useHrStore()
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
      description: 'Fechamento de benefícios calculado e preparado para envio.',
    })
    addActivity({
      title: 'Fechamento de Benefícios',
      description: 'Cálculo de compra de benefícios finalizado.',
      timestamp: 'Agora',
      icon: 'heart',
    })
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Compra de Benefícios</h1>
          <p className="text-muted-foreground">
            Calcule o custo mensal dos pacotes e gere a lista de pedidos baseada no perfil dos
            colaboradores.
          </p>
        </div>
        <Button onClick={handleProcessPurchase} className="gap-2">
          <ShoppingCart className="h-4 w-4" /> Processar Compra Mensal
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
            <span className="text-sm font-medium">Dias Úteis Mês:</span>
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
                <TableHead>Plano Saúde</TableHead>
                <TableHead className="text-right">VR Mensal</TableHead>
                <TableHead className="text-right">VT Mensal</TableHead>
                <TableHead className="text-right">Custo Estimado</TableHead>
                <TableHead className="text-right">Desconto Estimado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((emp) => {
                const vtMensal = (emp.vtDiario || 0) * diasUteis
                const vrMensal = (emp.vrDiario || 0) * diasUteis
                const saudeCusto = emp.healthPlan ? 350 : 0
                const custoTotal = vtMensal + vrMensal + saudeCusto

                // Simulação de desconto (6% VT + desc Saúde)
                const descVt = (emp.salary || 0) * 0.06
                let descSaude = 0
                if (emp.healthPlanDiscountType === 'Valor')
                  descSaude = emp.healthPlanDiscountValue || 0
                else if (emp.healthPlanDiscountType === 'Percentual')
                  descSaude = saudeCusto * ((emp.healthPlanDiscountValue || 0) / 100)

                const descontoEstimado = Math.min(vtMensal, descVt) + descSaude

                return (
                  <TableRow key={emp.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-medium">{emp.name}</div>
                      <div className="text-xs text-muted-foreground">Mat: {emp.matricula}</div>
                    </TableCell>
                    <TableCell className="text-sm">{emp.healthPlan || '-'}</TableCell>
                    <TableCell className="text-right font-medium text-emerald-600">
                      R$ {vrMensal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {vtMensal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      R$ {custoTotal.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-destructive">
                      - R$ {descontoEstimado.toFixed(2)}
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
