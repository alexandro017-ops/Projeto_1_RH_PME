import { useEffect } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import useHrStore from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'
import { Employee } from '@/lib/types'

const schema = z.object({
  matricula: z.string().min(1, 'Matrícula obrigatória'),
  name: z.string().min(2, 'Nome inválido'),
  cpf: z.string().min(11, 'CPF inválido'),
  department: z.string().min(1, 'Departamento obrigatório'),
  deptCode: z.string().optional(),
  role: z.string().min(2, 'Cargo obrigatório'),
  status: z.enum(['Ativo', 'Inativo']),
  hireDate: z.string().min(1, 'Data obrigatória'),
  salary: z.coerce.number().optional(),
  vtDiario: z.coerce.number().optional(),
  vrDiario: z.coerce.number().optional(),
  escala: z.string().optional(),
  healthPlan: z.string().optional(),
  healthPlanDiscountType: z.enum(['Valor', 'Percentual']).optional(),
  healthPlanDiscountValue: z.coerce.number().optional(),
})

const ESCALA_OPTIONS = [
  { value: '2ª A 6ª', label: '2ª A 6ª' },
  { value: '12x36', label: '12x36' },
  { value: '2ª A SAB', label: '2ª A SAB' },
  { value: '3ª A SAB', label: '3ª A SAB' },
  { value: 'DOM A 6ª', label: 'DOM A 6ª' },
  { value: 'HIBRIDO - 3X', label: 'HIBRIDO - 3X' },
  { value: 'HIBRIDO - 4X', label: 'HIBRIDO - 4X' },
  { value: 'HIBRIDO - 2ª E 6ª', label: 'HIBRIDO - 2ª E 6ª' },
  { value: 'HIBRIDO - 3ª E 5ª', label: 'HIBRIDO - 3ª E 5ª' },
]

const InputField = ({ form, name, label, type = 'text', ...props }: any) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <FormControl>
          <Input type={type} {...field} value={field.value ?? ''} {...props} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
)

const SelectField = ({ form, name, label, options }: any) => (
  <FormField
    control={form.control}
    name={name}
    render={({ field }) => (
      <FormItem>
        <FormLabel>{label}</FormLabel>
        <Select onValueChange={field.onChange} value={field.value || undefined}>
          <FormControl>
            <SelectTrigger>
              <SelectValue placeholder="Selecione" />
            </SelectTrigger>
          </FormControl>
          <SelectContent>
            {options.map((o: any) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <FormMessage />
      </FormItem>
    )}
  />
)

export function EmployeeForm({
  open,
  onOpenChange,
  employee,
  mode = 'create',
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  employee?: Employee | null
  mode?: 'create' | 'edit' | 'duplicate'
}) {
  const { addEmployee, updateEmployee } = useHrStore()
  const { toast } = useToast()
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Ativo', healthPlanDiscountType: 'Valor' },
  })

  useEffect(() => {
    if (open) {
      if (employee && mode !== 'create') {
        form.reset({ ...employee, matricula: mode === 'duplicate' ? '' : employee.matricula })
      } else {
        form.reset({ status: 'Ativo', healthPlanDiscountType: 'Valor', escala: '2ª A 6ª' })
      }
    }
  }, [open, employee, mode, form])

  function onSubmit(values: z.infer<typeof schema>) {
    if (mode === 'edit' && employee) {
      updateEmployee(employee.id, values)
      toast({ title: 'Sucesso', description: 'Colaborador atualizado!' })
    } else {
      addEmployee(values)
      toast({ title: 'Sucesso', description: 'Colaborador salvo com sucesso!' })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[750px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === 'edit'
              ? 'Editar Colaborador'
              : mode === 'duplicate'
                ? 'Duplicar Colaborador'
                : 'Novo Colaborador'}
          </DialogTitle>
          <DialogDescription>
            {mode === 'duplicate'
              ? 'Altere a matrícula para salvar a cópia.'
              : 'Preencha os dados cadastrais.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <InputField form={form} name="name" label="Nome Completo" />
              <InputField form={form} name="matricula" label="Matrícula" />
              <InputField form={form} name="cpf" label="CPF" />
              <InputField form={form} name="hireDate" label="Admissão" type="date" />
              <InputField form={form} name="department" label="Departamento" />
              <InputField form={form} name="deptCode" label="Cód Dpto" />
              <InputField form={form} name="role" label="Cargo" />
              <InputField
                form={form}
                name="salary"
                label="Salário (R$)"
                type="number"
                step="0.01"
              />
              <SelectField
                form={form}
                name="status"
                label="Status"
                options={[
                  { value: 'Ativo', label: 'Ativo' },
                  { value: 'Inativo', label: 'Inativo' },
                ]}
              />
            </div>

            <h4 className="font-semibold text-sm mt-4 border-b pb-2">Jornada e Benefícios</h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <SelectField
                form={form}
                name="escala"
                label="Escala/Jornada"
                options={ESCALA_OPTIONS}
              />
              <InputField
                form={form}
                name="vtDiario"
                label="VT Diário (R$)"
                type="number"
                step="0.01"
              />
              <InputField
                form={form}
                name="vrDiario"
                label="VR Diário (R$)"
                type="number"
                step="0.01"
              />

              <InputField form={form} name="healthPlan" label="Plano de Saúde" />
              <SelectField
                form={form}
                name="healthPlanDiscountType"
                label="Tipo Desconto Plano"
                options={[
                  { value: 'Valor', label: 'Valor (R$)' },
                  { value: 'Percentual', label: 'Percentual (%)' },
                ]}
              />
              <InputField
                form={form}
                name="healthPlanDiscountValue"
                label="Valor do Desconto"
                type="number"
                step="0.01"
              />
            </div>

            <div className="flex justify-end pt-4">
              <Button type="submit">Salvar Cadastro</Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
