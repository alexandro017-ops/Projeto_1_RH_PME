import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Employee } from '@/lib/types'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'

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
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Perfil do Colaborador</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center py-6">
          <Avatar className="h-24 w-24 mb-4">
            <AvatarImage
              src={`https://img.usecurling.com/ppl/large?gender=${employee.gender}&seed=${employee.avatarSeed}`}
            />
            <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
          </Avatar>
          <h2 className="text-xl font-bold">{employee.name}</h2>
          <p className="text-muted-foreground">{employee.role}</p>
          <Badge className="mt-2" variant={employee.status === 'Ativo' ? 'default' : 'destructive'}>
            {employee.status}
          </Badge>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground font-medium">Matrícula:</span>{' '}
            {employee.matricula}
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Departamento:</span>{' '}
            {employee.department}
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Admissão:</span>{' '}
            {employee.hireDate ? new Date(employee.hireDate).toLocaleDateString('pt-BR') : '-'}
          </div>
          <div>
            <span className="text-muted-foreground font-medium">Salário:</span>{' '}
            {employee.salary ? `R$ ${employee.salary.toFixed(2)}` : '-'}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
