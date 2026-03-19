import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { Employee, BenefitType, DiscountType } from '@/lib/types'

export function EmployeeForm({
  open,
  onOpenChange,
  employee,
  mode,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  employee: Employee | null
  mode: 'create' | 'edit' | 'duplicate'
}) {
  const { addEmployee, updateEmployee } = useHrStore()
  const { toast } = useToast()

  const [formData, setFormData] = useState<Partial<Employee>>({
    name: '',
    matricula: '',
    cpf: '',
    department: '',
    deptCode: '',
    role: '',
    status: 'Ativo',
    escala: '',
    hireDate: '',
    salary: 0,
    vtTipo: 'Diário',
    vrTipo: 'Diário',
    vaTipo: 'Mensal',
    hasHealthPlan: false,
    healthPlanDiscountType: 'Valor',
  })

  useEffect(() => {
    if (open) {
      if (employee && (mode === 'edit' || mode === 'duplicate')) {
        setFormData({ ...employee, matricula: mode === 'duplicate' ? '' : employee.matricula })
      } else {
        setFormData({
          name: '',
          matricula: '',
          cpf: '',
          department: '',
          deptCode: '',
          role: '',
          status: 'Ativo',
          escala: '',
          hireDate: '',
          salary: 0,
          vtTipo: 'Diário',
          vrTipo: 'Diário',
          vaTipo: 'Mensal',
          hasHealthPlan: false,
        })
      }
    }
  }, [open, employee, mode])

  const handleSave = () => {
    if (!formData.name || !formData.matricula || !formData.department || !formData.role) {
      return toast({
        title: 'Erro',
        description: 'Preencha os campos obrigatórios.',
        variant: 'destructive',
      })
    }
    if (mode === 'edit' && employee) {
      updateEmployee(employee.id, formData)
      toast({ title: 'Sucesso', description: 'Colaborador atualizado.' })
    } else {
      addEmployee(formData as Omit<Employee, 'id' | 'avatarSeed' | 'gender'>)
      toast({ title: 'Sucesso', description: 'Colaborador cadastrado.' })
    }
    onOpenChange(false)
  }

  const defaultScales = ['2ª A 6ª', '12x36', '6x1', 'Híbrido', 'Administrativo']
  const scaleOptions =
    formData.escala && !defaultScales.includes(formData.escala)
      ? [formData.escala, ...defaultScales]
      : defaultScales

  const renderBenefitSection = (label: string, fieldPrefix: 'vt' | 'vr' | 'va') => {
    const tipo = formData[`${fieldPrefix}Tipo` as keyof Employee] as BenefitType
    return (
      <div className="space-y-3 p-4 border rounded-md bg-muted/10">
        <div className="font-semibold text-sm flex justify-between items-center border-b pb-2">
          {label}
          <Select
            value={tipo || 'Diário'}
            onValueChange={(v) => setFormData({ ...formData, [`${fieldPrefix}Tipo`]: v })}
          >
            <SelectTrigger className="w-[120px] h-7 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Diário">Diário</SelectItem>
              <SelectItem value="Mensal">Mensal</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label className="text-xs">
            Valor {tipo === 'Mensal' ? 'Mensal Fixo' : 'Diário'} (R$)
          </Label>
          <Input
            type="number"
            value={
              ((tipo === 'Mensal'
                ? formData[`${fieldPrefix}Mensal` as keyof Employee]
                : formData[`${fieldPrefix}Diario` as keyof Employee]) as number) || ''
            }
            onChange={(e) =>
              setFormData({
                ...formData,
                [tipo === 'Mensal' ? `${fieldPrefix}Mensal` : `${fieldPrefix}Diario`]: Number(
                  e.target.value,
                ),
              })
            }
          />
        </div>
      </div>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>
            {mode === 'edit' ? 'Editar' : mode === 'duplicate' ? 'Duplicar' : 'Novo'} Colaborador
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="dados" className="flex-1 flex flex-col min-h-0">
          <div className="px-6 border-b shrink-0">
            <TabsList className="w-full justify-start h-auto p-0 bg-transparent gap-6">
              <TabsTrigger
                value="dados"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none px-0 py-2"
              >
                Dados Pessoais
              </TabsTrigger>
              <TabsTrigger
                value="financeiro"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none px-0 py-2"
              >
                Financeiro & Benefícios
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dados" className="p-6 flex-1 overflow-y-auto m-0">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2 col-span-2 sm:col-span-1">
                <Label>Nome *</Label>
                <Input
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Matrícula *</Label>
                <Input
                  value={formData.matricula || ''}
                  onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>CPF</Label>
                <Input
                  value={formData.cpf || ''}
                  onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                />
              </div>
              <div className="space-y-2">
                <Label>Cód Dpto</Label>
                <Input
                  value={formData.deptCode || ''}
                  onChange={(e) => setFormData({ ...formData, deptCode: e.target.value })}
                  placeholder="Ex: 14401001"
                />
              </div>
              <div className="space-y-2">
                <Label>Descrição do Departamento *</Label>
                <Input
                  value={formData.department || ''}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Cargo *</Label>
                <Input
                  value={formData.role || ''}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Escala</Label>
                <Select
                  value={formData.escala || 'Nenhuma'}
                  onValueChange={(v) =>
                    setFormData({ ...formData, escala: v === 'Nenhuma' ? '' : v })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Selecione..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Nenhuma">Não definida</SelectItem>
                    {scaleOptions.map((scale) => (
                      <SelectItem key={scale} value={scale}>
                        {scale}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <Select
                  value={formData.status}
                  onValueChange={(v: any) => setFormData({ ...formData, status: v })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Ativo">Ativo</SelectItem>
                    <SelectItem value="Inativo">Inativo</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Data de Admissão</Label>
                <Input
                  type="date"
                  value={formData.hireDate || ''}
                  onChange={(e) => setFormData({ ...formData, hireDate: e.target.value })}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="financeiro" className="p-6 flex-1 overflow-y-auto m-0 space-y-6">
            <div className="space-y-2 w-1/2">
              <Label className="text-lg font-bold">Salário Base (R$)</Label>
              <Input
                type="number"
                step="0.01"
                className="text-lg font-medium border-primary/50"
                value={formData.salary || ''}
                onChange={(e) => setFormData({ ...formData, salary: Number(e.target.value) })}
              />
              <p className="text-xs text-muted-foreground">
                Usado no cálculo de proporcionalidade.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {renderBenefitSection('Vale Transporte', 'vt')}
              {renderBenefitSection('Vale Refeição', 'vr')}
              {renderBenefitSection('Vale Alimentação', 'va')}
            </div>

            <div className="space-y-4 p-4 border rounded-md">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold text-sm">Plano de Saúde</h4>
                  <p className="text-xs text-muted-foreground">
                    Habilitar cálculo de desconto automatizado.
                  </p>
                </div>
                <Switch
                  checked={formData.hasHealthPlan || false}
                  onCheckedChange={(v) => setFormData({ ...formData, hasHealthPlan: v })}
                />
              </div>

              {formData.hasHealthPlan && (
                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div className="space-y-2">
                    <Label>Tipo de Desconto (Conforme Regra do Cliente)</Label>
                    <Select
                      value={formData.healthPlanDiscountType || 'Valor'}
                      onValueChange={(v) =>
                        setFormData({ ...formData, healthPlanDiscountType: v as DiscountType })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Valor">Valor Fixo (R$)</SelectItem>
                        <SelectItem value="Percentual">Percentual (%)</SelectItem>
                        <SelectItem value="Percentual do Salário">% do Salário Base</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Valor / Porcentagem</Label>
                    <Input
                      type="number"
                      value={formData.healthPlanDiscountValue || ''}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          healthPlanDiscountValue: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="p-6 border-t shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
