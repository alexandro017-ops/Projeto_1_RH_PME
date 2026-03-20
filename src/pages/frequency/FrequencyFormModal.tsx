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
import useHrStore from '@/stores/useHrStore'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'
import { FrequencyRecord } from '@/lib/types'

export function FrequencyFormModal({
  open,
  onOpenChange,
  initialData,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialData?: FrequencyRecord | null
}) {
  const { addFrequency, updateFrequency, employees } = useHrStore()
  const { toast } = useToast()

  const [employeeId, setEmployeeId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [reason, setReason] = useState('Trabalho Regular')
  const [daysWorked, setDaysWorked] = useState('30')

  useEffect(() => {
    if (open) {
      if (initialData) {
        setEmployeeId(initialData.employeeId)
        setStartDate(initialData.startDate)
        setEndDate(initialData.endDate)
        setReason(initialData.reason)
        setDaysWorked(initialData.daysWorked.toString())
      } else {
        setEmployeeId('')
        setStartDate('')
        setEndDate('')
        setReason('Trabalho Regular')
        setDaysWorked('30') // Default assumes a full month worked
      }
    }
  }, [open, initialData])

  const handleSave = () => {
    if (!employeeId || !startDate || !endDate || !reason || !daysWorked) {
      toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      })
      return
    }

    if (initialData) {
      updateFrequency(initialData.id, {
        employeeId,
        startDate,
        endDate,
        reason,
        daysWorked: Number(daysWorked),
      })
      toast({
        title: 'Frequência atualizada',
        description: 'As alterações foram salvas com sucesso.',
      })
    } else {
      addFrequency({
        employeeId,
        startDate,
        endDate,
        reason,
        daysWorked: Number(daysWorked),
      })
      toast({
        title: 'Frequência registrada',
        description: 'O registro foi adicionado e integrado à memória de cálculo.',
      })
    }

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {initialData ? 'Editar Frequência' : 'Lançamento de Frequência'}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>
              Colaborador <span className="text-destructive">*</span>
            </Label>
            <Select value={employeeId} onValueChange={setEmployeeId} disabled={!!initialData}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o colaborador..." />
              </SelectTrigger>
              <SelectContent>
                {employees.map((e) => (
                  <SelectItem key={e.id} value={e.id}>
                    {e.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Competência - Início</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>Competência - Fim</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Motivo Lançamento</Label>
              <Input
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ex: Trabalho Regular, Férias..."
              />
            </div>
            <div className="space-y-2">
              <Label>
                Dias Trabalhados <span className="text-destructive">*</span>
              </Label>
              <Input
                type="number"
                min="0"
                max="31"
                value={daysWorked}
                onChange={(e) => setDaysWorked(e.target.value)}
                className="font-bold text-primary"
              />
              <p className="text-[10px] text-muted-foreground mt-1">
                Usado p/ cálculo de Reembolso/Devolução.
              </p>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Lançamento</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
