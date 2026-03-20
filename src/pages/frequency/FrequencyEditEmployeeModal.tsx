import { useEffect, useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogHeader,
  DialogFooter,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { useHrStore } from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'

interface FrequencyEditEmployeeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeData: {
    matricula?: string
    nome?: string
    departmentName?: string
    periodoPonto?: string
  } | null
}

export function FrequencyEditEmployeeModal({
  open,
  onOpenChange,
  employeeData,
}: FrequencyEditEmployeeModalProps) {
  const { toast } = useToast()
  const records = useHrStore((state) => state.frequencyRecords)
  const updateFrequencyRecord = useHrStore((state) => state.updateFrequencyRecord)

  const record = records.find((r) => r.matricula === employeeData?.matricula)

  const [horas, setHoras] = useState('')
  const [motivos, setMotivos] = useState('')

  useEffect(() => {
    if (record && open) {
      setHoras(record.horasTrabalhadasDias || '')
      setMotivos(record.motivos || '')
    }
  }, [record, open])

  const handleSave = () => {
    if (record) {
      updateFrequencyRecord(record.id, {
        horasTrabalhadasDias: horas,
        motivos: motivos,
      })
      toast({
        title: 'Registro atualizado',
        description: 'As informações de frequência foram salvas.',
      })
      onOpenChange(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Visualizar / Editar Frequência</DialogTitle>
          <DialogDescription>
            Detalhes consolidados do colaborador {employeeData?.nome}.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground mb-4 bg-muted/30 p-3 rounded-md">
            <div>
              <span className="block font-semibold text-foreground">Matrícula</span>
              {employeeData?.matricula || '-'}
            </div>
            <div>
              <span className="block font-semibold text-foreground">Departamento</span>
              {employeeData?.departmentName || '-'}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="horas-edit">Horas Trabalhadas (dias)</Label>
            <Input
              id="horas-edit"
              placeholder="Ex: 18"
              value={horas}
              onChange={(e) => setHoras(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="motivos-edit">Motivo(s) / Observações</Label>
            <Input
              id="motivos-edit"
              placeholder="Ex: Falta justificada, Férias..."
              value={motivos}
              onChange={(e) => setMotivos(e.target.value)}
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
