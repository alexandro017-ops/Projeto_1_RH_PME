import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Employee } from '@/lib/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import useHrStore from '@/stores/useHrStore'

export function EmployeeProfile({
  employee,
  open,
  onOpenChange,
}: {
  employee: Employee | null
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { benefitPurchases } = useHrStore()

  if (!employee) return null

  const purchases = benefitPurchases.filter((p) => p.matricula === employee.matricula)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-0 shrink-0">
          <DialogTitle>Perfil do Colaborador</DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-6 pt-2">
          <div className="flex flex-col items-center py-4">
            <Avatar className="h-20 w-20 mb-4">
              <AvatarImage
                src={`https://img.usecurling.com/ppl/large?gender=${employee.gender}&seed=${employee.avatarSeed}`}
              />
              <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <h2 className="text-xl font-bold text-center">{employee.name}</h2>
            <p className="text-muted-foreground text-center">{employee.role}</p>
            <Badge
              className="mt-2"
              variant={employee.status === 'Ativo' ? 'default' : 'destructive'}
            >
              {employee.status}
            </Badge>
          </div>

          <Tabs defaultValue="resumo" className="w-full mt-4 flex flex-col flex-1 min-h-0">
            <TabsList className="w-full grid grid-cols-2 shrink-0">
              <TabsTrigger value="resumo">Visão Geral</TabsTrigger>
              <TabsTrigger value="historico">Histórico de Compras</TabsTrigger>
            </TabsList>

            <TabsContent value="resumo" className="space-y-4 mt-4 overflow-y-auto flex-1 p-1">
              <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-sm p-4 bg-muted/20 rounded-md border">
                <div>
                  <span className="text-muted-foreground block text-xs mb-0.5">Matrícula:</span>{' '}
                  <span className="font-medium">{employee.matricula}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-0.5">CPF:</span>{' '}
                  <span className="font-medium">{employee.cpf || '-'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-0.5">Admissão:</span>{' '}
                  <span className="font-medium">
                    {employee.hireDate
                      ? new Date(employee.hireDate + 'T00:00:00').toLocaleDateString('pt-BR')
                      : '-'}
                  </span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-xs mb-0.5">Salário Base:</span>{' '}
                  <span className="font-medium">
                    {employee.salary ? `R$ ${employee.salary.toFixed(2)}` : '-'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground block text-xs mb-0.5">
                    Departamento (Código):
                  </span>{' '}
                  <span className="font-medium">
                    {employee.department} {employee.deptCode ? `(${employee.deptCode})` : ''}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-muted-foreground block text-xs mb-0.5">Escala:</span>{' '}
                  <span className="font-medium">{employee.escala || '-'}</span>
                </div>
              </div>

              <Separator />

              <div>
                <h4 className="font-semibold text-sm mb-2">Configuração de Benefícios</h4>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm bg-muted/20 p-3 rounded-md border">
                  <div>
                    <span className="text-muted-foreground block text-xs">Vale Transporte</span>
                    <span className="font-medium">
                      {employee.vtTipo}:{' '}
                      {employee.vtTipo === 'Mensal'
                        ? `R$ ${employee.vtMensal || 0}`
                        : `R$ ${employee.vtDiario || 0}/dia`}
                    </span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Vale Refeição</span>
                    <span className="font-medium">
                      {employee.vrTipo}:{' '}
                      {employee.vrTipo === 'Mensal'
                        ? `R$ ${employee.vrMensal || 0}`
                        : `R$ ${employee.vrDiario || 0}/dia`}
                    </span>
                  </div>
                  <div className="col-span-2 mt-2 pt-2 border-t">
                    <span className="text-muted-foreground block text-xs">Plano de Saúde</span>
                    {employee.hasHealthPlan ? (
                      <span className="font-medium text-emerald-600 flex items-center gap-1">
                        Ativo ({employee.healthPlanDiscountType}: {employee.healthPlanDiscountValue}
                        )
                      </span>
                    ) : (
                      <span className="font-medium text-muted-foreground">Inativo</span>
                    )}
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="historico" className="mt-4 overflow-y-auto flex-1 p-1">
              <div className="border rounded-md">
                <Table>
                  <TableHeader className="bg-muted/50 sticky top-0">
                    <TableRow>
                      <TableHead>Data da Importação</TableHead>
                      <TableHead>Benefício</TableHead>
                      <TableHead className="text-right">Valor</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {purchases.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={4} className="text-center py-6 text-muted-foreground">
                          Nenhum registro de histórico de compras encontrado para este colaborador.
                        </TableCell>
                      </TableRow>
                    ) : (
                      purchases.map((p) => (
                        <TableRow key={p.id}>
                          <TableCell className="font-medium">{p.purchaseDate}</TableCell>
                          <TableCell>{p.category}</TableCell>
                          <TableCell className="text-right text-primary font-medium">
                            R$ {p.purchaseValue.toFixed(2)}
                          </TableCell>
                          <TableCell>
                            <Badge
                              variant="outline"
                              className="bg-emerald-50 text-emerald-700 border-emerald-200"
                            >
                              {p.status || 'Processado'}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </DialogContent>
    </Dialog>
  )
}
