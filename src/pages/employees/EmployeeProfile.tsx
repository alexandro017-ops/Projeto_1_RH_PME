import { Employee } from '@/lib/types'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader className="pb-6">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 shadow-sm">
              <AvatarImage
                src={`https://img.usecurling.com/ppl/medium?gender=${employee.gender}&seed=${employee.avatarSeed}`}
              />
              <AvatarFallback>{employee.name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div>
              <SheetTitle className="text-xl">{employee.name}</SheetTitle>
              <SheetDescription className="sr-only">Perfil do colaborador</SheetDescription>
              <div className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                {employee.role}
                <Badge
                  variant={employee.status === 'Ativo' ? 'default' : 'destructive'}
                  className="ml-2 font-normal"
                >
                  {employee.status}
                </Badge>
              </div>
            </div>
          </div>
        </SheetHeader>

        <Tabs defaultValue="pessoais" className="w-full">
          <TabsList className="grid w-full grid-cols-4 mb-6">
            <TabsTrigger value="pessoais">Dados</TabsTrigger>
            <TabsTrigger value="beneficios">Benefícios</TabsTrigger>
            <TabsTrigger value="ausencias">Ausências</TabsTrigger>
            <TabsTrigger value="documentos">Docs</TabsTrigger>
          </TabsList>

          <TabsContent value="pessoais" className="space-y-4 animate-fade-in">
            <h3 className="font-semibold text-lg">Informações Pessoais</h3>
            <Separator />
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div>
                <p className="text-muted-foreground">Matrícula</p>
                <p className="font-medium">{employee.matricula}</p>
              </div>
              <div>
                <p className="text-muted-foreground">CPF</p>
                <p className="font-medium">{employee.cpf}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Departamento</p>
                <p className="font-medium">{employee.department}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Cód Dpto</p>
                <p className="font-medium">{employee.deptCode || '-'}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Data de Admissão</p>
                <p className="font-medium">
                  {new Date(employee.hireDate).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Salário</p>
                <p className="font-medium">
                  {employee.salary
                    ? `R$ ${employee.salary.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
                    : 'Não informado'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Cargo</p>
                <p className="font-medium">{employee.role}</p>
              </div>
              {employee.dismissalDate && (
                <div>
                  <p className="text-muted-foreground">Data de Demissão</p>
                  <p className="font-medium">
                    {new Date(employee.dismissalDate).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="beneficios" className="animate-fade-in space-y-4">
            <h3 className="font-semibold text-lg">Benefícios e Escala</h3>
            <Separator />
            <div className="grid grid-cols-2 gap-y-4 text-sm">
              <div>
                <p className="text-muted-foreground">Vale Transporte Diário</p>
                <p className="font-medium">
                  {employee.vtDiario ? `R$ ${employee.vtDiario.toFixed(2)}` : 'Não cadastrado'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Vale Refeição Diário</p>
                <p className="font-medium">
                  {employee.vrDiario ? `R$ ${employee.vrDiario.toFixed(2)}` : 'Não cadastrado'}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Plano de Saúde</p>
                <p className="font-medium">{employee.healthPlan || 'Não cadastrado'}</p>
              </div>
              {employee.healthPlan && employee.healthPlanDiscountValue !== undefined && (
                <div>
                  <p className="text-muted-foreground">Desconto do Plano</p>
                  <p className="font-medium text-destructive">
                    {employee.healthPlanDiscountType === 'Valor'
                      ? `R$ ${employee.healthPlanDiscountValue.toFixed(2)}`
                      : `${employee.healthPlanDiscountValue}%`}
                  </p>
                </div>
              )}
              <div className="col-span-2">
                <p className="text-muted-foreground">Escala</p>
                <p className="font-medium">{employee.escala || 'Padrão'}</p>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="ausencias" className="animate-fade-in text-center py-8">
            <p className="text-muted-foreground">Histórico de ausências do colaborador.</p>
          </TabsContent>
          <TabsContent value="documentos" className="animate-fade-in text-center py-8">
            <p className="text-muted-foreground">Cofre de documentos pessoais vazio.</p>
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  )
}
