import { useState } from 'react'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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
import { PlusCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'

const schema = z.object({
  matricula: z.string().min(1, 'Matrícula obrigatória'),
  name: z.string().min(2, 'Nome inválido'),
  cpf: z.string().min(11, 'CPF inválido'),
  department: z.string().min(1, 'Selecione um departamento'),
  role: z.string().min(2, 'Cargo obrigatório'),
  status: z.enum(['Ativo', 'Inativo']),
  hireDate: z.string().min(1, 'Data obrigatória'),
  vtDiario: z.coerce.number().optional(),
  vrDiario: z.coerce.number().optional(),
  healthPlan: z.string().optional(),
  healthPlanDiscountType: z.enum(['Valor', 'Percentual']).optional(),
  healthPlanDiscountValue: z.coerce.number().optional(),
})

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
        <Select onValueChange={field.onChange} defaultValue={field.value}>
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

export function EmployeeForm() {
  const [open, setOpen] = useState(false)
  const { addEmployee } = useHrStore()
  const { toast } = useToast()

  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { status: 'Ativo', healthPlanDiscountType: 'Valor' },
  })

  const discountType = form.watch('healthPlanDiscountType')

  function onSubmit(values: z.infer<typeof schema>) {
    addEmployee(values)
    setOpen(false)
    form.reset()
    toast({ title: 'Sucesso', description: 'Colaborador cadastrado com sucesso!' })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">
          <PlusCircle className="mr-2 h-4 w-4" /> Cadastrar Colaborador
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Novo Colaborador</DialogTitle>
          <DialogDescription>Preencha os dados do novo membro da equipe.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <InputField form={form} name="name" label="Nome Completo" placeholder="João da Silva" />
            <div className="grid grid-cols-2 gap-4">
              <InputField form={form} name="matricula" label="Matrícula" placeholder="EMP-001" />
              <InputField form={form} name="cpf" label="CPF" placeholder="000.000.000-00" />
              <InputField form={form} name="hireDate" label="Data Admissão" type="date" />
              <SelectField
                form={form}
                name="department"
                label="Departamento"
                options={[
                  { value: 'Tecnologia', label: 'Tecnologia' },
                  { value: 'Recursos Humanos', label: 'RH' },
                  { value: 'Vendas', label: 'Vendas' },
                  { value: 'Financeiro', label: 'Financeiro' },
                  { value: 'Marketing', label: 'Marketing' },
                ]}
              />
            </div>
            <InputField form={form} name="role" label="Cargo" placeholder="Analista" />

            <h4 className="font-semibold text-sm mt-4 border-b pb-2">Benefícios</h4>
            <div className="grid grid-cols-2 gap-4">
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
            </div>
            <InputField
              form={form}
              name="healthPlan"
              label="Plano de Saúde"
              placeholder="Ex: SulAmérica"
            />
            <div className="grid grid-cols-2 gap-4">
              <SelectField
                form={form}
                name="healthPlanDiscountType"
                label="Tipo de Desconto"
                options={[
                  { value: 'Valor', label: 'Fixo (R$)' },
                  { value: 'Percentual', label: 'Percentual (%)' },
                ]}
              />
              <InputField
                form={form}
                name="healthPlanDiscountValue"
                label={`Desconto (${discountType === 'Valor' ? 'R$' : '%'})`}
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
