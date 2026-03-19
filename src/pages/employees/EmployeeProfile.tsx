import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Employee } from '@/lib/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'

export function EmployeeProfile({
  employee,
  open,
  onOpenChange,
}: {
  employee: Employee | null
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  if (!employee) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Perfil do Colaborador</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center py-4">
          <Avatar className="h-20 w-20 mb-4">
            <AvatarImage
              src={`https://img.usecurling.com/ppl/large?gender=${employee.gender}&seed=${employee.avatarSeed}`}
            />
            <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-bold text-center">{employee.name}</h2>
          <p className="text-muted-foreground text-center">{employee.role}</p>
          <Badge className="mt-2" variant={employee.status === 'Ativo' ? 'default' : 'destructive'}>
            {employee.status}
          </Badge>
        </div>

        <div className="space-y-4">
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
                    Ativo ({employee.healthPlanDiscountType}: {employee.healthPlanDiscountValue})
                  </span>
                ) : (
                  <span className="font-medium text-muted-foreground">Inativo</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
