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
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'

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
    role: '',
    status: 'Ativo',
    hireDate: '',
    salary: 0,
  })

  useEffect(() => {
    if (open) {
      if (employee && (mode === 'edit' || mode === 'duplicate')) {
        setFormData({
          ...employee,
          matricula: mode === 'duplicate' ? '' : employee.matricula,
        })
      } else {
        setFormData({
          name: '',
          matricula: '',
          cpf: '',
          department: '',
          role: '',
          status: 'Ativo',
          hireDate: '',
          salary: 0,
        })
      }
    }
  }, [open, employee, mode])

  const handleSave = () => {
    if (!formData.name || !formData.matricula || !formData.department || !formData.role) {
      toast({
        title: 'Erro',
        description: 'Preencha os campos obrigatórios.',
        variant: 'destructive',
      })
      return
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {mode === 'edit' ? 'Editar' : mode === 'duplicate' ? 'Duplicar' : 'Novo'} Colaborador
          </DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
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
            <Label>Departamento *</Label>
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
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
