import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useHrStore } from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'

interface FrequencyEditEmployeeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeData: any | null
}

export function FrequencyEditEmployeeModal({
  open,
  onOpenChange,
  employeeData,
}: FrequencyEditEmployeeModalProps) {
  const [nome, setNome] = useState('')
  const [departmentName, setDepartmentName] = useState('')
  const [dataAdmissao, setDataAdmissao] = useState('')
  const [periodoPonto, setPeriodoPonto] = useState('')

  const updateFrequencyRecords = useHrStore((state) => state.updateFrequencyRecords)
  const { toast } = useToast()

  useEffect(() => {
    if (employeeData && open) {
      setNome(employeeData.nome || '')
      setDepartmentName(employeeData.departmentName || '')
      setDataAdmissao(employeeData.dataAdmissao || '')
      setPeriodoPonto(employeeData.periodoPonto || '')
    }
  }, [employeeData, open])

  const handleSave = () => {
    if (!employeeData) return

    updateFrequencyRecords(employeeData._rawIds, {
      nome,
      departmentName,
      dataAdmissao,
      periodoPonto,
    })

    toast({
      title: 'Colaborador atualizado',
      description: 'As informações foram modificadas em todos os registros do ponto.',
    })

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Editar Informações</DialogTitle>
          <DialogDescription>
            Alterar os dados base do colaborador. Isso atualizará todos os registros de ponto
            vinculados.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="nome">Nome</Label>
            <Input id="nome" value={nome} onChange={(e) => setNome(e.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="departmentName">Nome do Departamento</Label>
            <Input
              id="departmentName"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dataAdmissao">Data de Admissão</Label>
              <Input
                id="dataAdmissao"
                value={dataAdmissao}
                onChange={(e) => setDataAdmissao(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="periodoPonto">Período de Ponto</Label>
              <Input
                id="periodoPonto"
                value={periodoPonto}
                onChange={(e) => setPeriodoPonto(e.target.value)}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
