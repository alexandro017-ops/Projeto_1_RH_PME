import { useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Search, Info } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import useHrStore from '@/stores/useHrStore'

export function DevolucaoReembolsoReport() {
  const { employees, frequencies, customerRules } = useHrStore()
  const [searchTerm, setSearchTerm] = useState('')

  const reportData = useMemo(() => {
    return employees
      .filter(
        (e) =>
          e.status === 'Ativo' &&
          (e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            e.department.toLowerCase().includes(searchTerm.toLowerCase())),
      )
      .map((emp) => {
        // Find rules for department, or use generic fallback
        const rule = customerRules.find((r) => r['Nº DEPARTAMENTO'] === emp.deptCode)
        const expectedDays = rule?.vrDias || 22 // Configured purchased days in period
        const vrValue = rule?.vrValorDiario || emp.vrDiario || 45.0 // Daily rate

        // Get actual worked days from frequency for the defined period
        const freq = frequencies.find((f) => f.employeeId === emp.id)
        const actualDays = freq?.daysWorked || 0 // Source of Truth after import

        const diff = actualDays - expectedDays

        let devolucao = 0
        let reembolso = 0

        if (diff < 0) devolucao = Math.abs(diff) * vrValue
        if (diff > 0) reembolso = diff * vrValue

        return {
          emp,
          rule,
          actualDays,
          expectedDays,
          diff,
          devolucao,
          reembolso,
          hasFreq: !!freq,
        }
      })
  }, [employees, frequencies, customerRules, searchTerm])

  return (
    <Card className="shadow-sm h-full flex flex-col min-h-0 overflow-hidden border-border/60">
      <CardHeader className="pb-3 border-b bg-muted/10 shrink-0">
        <div className="flex justify-between items-center gap-4">
          <div>
            <CardTitle className="text-lg">Relatório de Devolução e Reembolso (VR)</CardTitle>
            <CardDescription>
              Reconciliação entre Dias Comprados (Regra) e Dias Trabalhados (Frequência).
            </CardDescription>
          </div>
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar colaborador..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-auto flex flex-col">
        <div className="p-4 shrink-0 border-b">
          <Alert className="bg-indigo-50 border-indigo-100 text-indigo-800 p-3">
            <Info className="h-4 w-4 text-indigo-600" />
            <AlertDescription className="text-xs">
              O ciclo de folha (Período de Ponto) é configurado na Particularidade do Cliente. A
              fórmula baseia-se em:{' '}
              <strong>
                (Dias Trabalhados importados na Frequência) - (Dias Padrão Comprados para o Período)
              </strong>
              . O valor da diferença é multiplicado pelo valor diário do benefício (VR/VT).
            </AlertDescription>
          </Alert>
        </div>
        <Table className="relative min-w-full flex-1">
          <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
            <TableRow>
              <TableHead className="pl-6">Colaborador / Depto</TableHead>
              <TableHead className="text-center">Ciclo de Ponto</TableHead>
              <TableHead className="text-center">Dias Comprados</TableHead>
              <TableHead className="text-center bg-yellow-50">Dias Trabalhados</TableHead>
              <TableHead className="text-center">Diferença</TableHead>
              <TableHead className="text-right">Devolução (Desc.)</TableHead>
              <TableHead className="text-right pr-6">Reembolso (Crédito)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {reportData.map(
              ({ emp, rule, actualDays, expectedDays, diff, devolucao, reembolso, hasFreq }) => (
                <TableRow key={emp.id} className="hover:bg-muted/30">
                  <TableCell className="pl-6">
                    <div className="font-medium">{emp.name}</div>
                    <div className="text-xs text-muted-foreground">{emp.department}</div>
                  </TableCell>
                  <TableCell className="text-center text-xs">
                    {rule?.periodoPontoInicio && rule?.periodoPontoFim
                      ? `Dia ${rule.periodoPontoInicio} a ${rule.periodoPontoFim}`
                      : 'Mês Fechado'}
                  </TableCell>
                  <TableCell className="text-center font-medium text-muted-foreground">
                    {expectedDays}
                  </TableCell>
                  <TableCell className="text-center bg-yellow-50/50">
                    {hasFreq ? (
                      <span className="font-bold text-primary">{actualDays}</span>
                    ) : (
                      <Badge
                        variant="outline"
                        className="text-[10px] text-amber-600 border-amber-300"
                      >
                        Sem Ponto
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {hasFreq && diff !== 0 ? (
                      <span
                        className={`font-semibold ${diff > 0 ? 'text-emerald-600' : 'text-destructive'}`}
                      >
                        {diff > 0 ? '+' : ''}
                        {diff}
                      </span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right text-destructive font-medium">
                    {devolucao > 0 ? `R$ ${devolucao.toFixed(2)}` : '-'}
                  </TableCell>
                  <TableCell className="text-right pr-6 text-emerald-600 font-medium">
                    {reembolso > 0 ? `R$ ${reembolso.toFixed(2)}` : '-'}
                  </TableCell>
                </TableRow>
              ),
            )}
            {reportData.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                  Nenhum colaborador encontrado para o relatório.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
