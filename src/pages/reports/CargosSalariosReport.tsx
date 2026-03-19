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
import { AlertCircle, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'
import { calculateProportionalSalary } from '@/lib/utils'

export function CargosSalariosReport() {
  const { employees } = useHrStore()
  const [searchTerm, setSearchTerm] = useState('')

  const activeEmployees = useMemo(() => employees.filter((e) => e.status === 'Ativo'), [employees])

  // Group employees by Role to find discrepancies
  const rolesMap = useMemo(() => {
    const map: Record<string, Employee[]> = {}
    activeEmployees.forEach((emp) => {
      if (!map[emp.role]) map[emp.role] = []
      map[emp.role].push(emp)
    })
    return map
  }, [activeEmployees])

  const filteredEmployees = useMemo(() => {
    return activeEmployees.filter(
      (emp) =>
        emp.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        emp.role.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [activeEmployees, searchTerm])

  return (
    <Card className="shadow-sm h-full flex flex-col min-h-0 overflow-hidden border-border/60">
      <CardHeader className="pb-3 border-b bg-muted/10 shrink-0">
        <div className="flex justify-between items-center gap-4">
          <div>
            <CardTitle className="text-lg">Auditoria de Cargos e Salários</CardTitle>
            <CardDescription>
              Visualiza salários nominais, proporcionais e identifica divergências na mesma função.
            </CardDescription>
          </div>
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar colaborador ou cargo..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 overflow-auto">
        <Table className="relative min-w-full">
          <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
            <TableRow>
              <TableHead className="pl-6">Colaborador</TableHead>
              <TableHead>Cargo (Função)</TableHead>
              <TableHead className="text-right">Salário Nominal</TableHead>
              <TableHead className="text-right">Salário Proporcional (Mês)</TableHead>
              <TableHead className="text-center">Status / Auditoria</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredEmployees.map((emp) => {
              const peers = rolesMap[emp.role]
              // Discrepancy occurs if any peer has a different salary
              const hasDiscrepancy = peers.some((p) => p.salary !== emp.salary)
              const proportional = calculateProportionalSalary(emp.salary || 0, emp.hireDate)
              const isProportional = proportional !== emp.salary && proportional > 0

              return (
                <TableRow key={emp.id} className="hover:bg-muted/30">
                  <TableCell className="pl-6 font-medium">{emp.name}</TableCell>
                  <TableCell>{emp.role}</TableCell>
                  <TableCell className="text-right">R$ {(emp.salary || 0).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <span className={isProportional ? 'font-bold text-amber-600' : ''}>
                      R$ {proportional.toFixed(2)}
                    </span>
                    {isProportional && (
                      <div className="text-[10px] text-muted-foreground mt-0.5">
                        Admissão: {new Date(emp.hireDate).toLocaleDateString('pt-BR')}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-center">
                    {hasDiscrepancy ? (
                      <Badge variant="destructive" className="gap-1 shadow-none">
                        <AlertCircle className="w-3 h-3" /> Divergência na Função
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">OK</span>
                    )}
                  </TableCell>
                </TableRow>
              )
            })}
            {filteredEmployees.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                  Nenhum registro encontrado.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
