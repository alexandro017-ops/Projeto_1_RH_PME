import { useState } from 'react'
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

interface FrequencyBulkEditModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  selectedIds: string[]
  onClearSelection: () => void
}

export function FrequencyBulkEditModal({
  open,
  onOpenChange,
  selectedIds,
  onClearSelection,
}: FrequencyBulkEditModalProps) {
  const [motivos, setMotivos] = useState('')
  const [escala, setEscala] = useState('')
  const [horasPrevistas, setHorasPrevistas] = useState('')

  const updateFrequencyRecords = useHrStore((state) => state.updateFrequencyRecords)
  const { toast } = useToast()

  const handleSave = () => {
    const dataToUpdate: any = {}
    if (motivos) dataToUpdate.motivos = motivos
    if (escala) dataToUpdate.escala = escala
    if (horasPrevistas) dataToUpdate.horasPrevistas = horasPrevistas

    if (Object.keys(dataToUpdate).length > 0) {
      updateFrequencyRecords(selectedIds, dataToUpdate)
      toast({
        title: 'Registros atualizados',
        description: `${selectedIds.length} registros foram modificados com sucesso.`,
      })
    } else {
      toast({
        title: 'Nenhuma alteração',
        description: 'Nenhum campo foi preenchido para atualização.',
      })
    }

    setMotivos('')
    setEscala('')
    setHorasPrevistas('')
    onOpenChange(false)
    onClearSelection()
  }

  const handleCancel = () => {
    setMotivos('')
    setEscala('')
    setHorasPrevistas('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleCancel}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Edição Coletiva</DialogTitle>
          <DialogDescription>
            Atualize as informações para os {selectedIds.length} registros selecionados. Campos
            deixados em branco não serão modificados.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="motivos">Motivo(s)</Label>
            <Input
              id="motivos"
              placeholder="Ex: Abono, Férias, Folga"
              value={motivos}
              onChange={(e) => setMotivos(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="escala">Escala</Label>
            <Input
              id="escala"
              placeholder="Ex: 5X2 - 09:00 AS 16:00 (H.E 50%)"
              value={escala}
              onChange={(e) => setEscala(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="horasPrevistas">Horas Previstas</Label>
            <Input
              id="horasPrevistas"
              placeholder="Ex: 06:00"
              value={horasPrevistas}
              onChange={(e) => setHorasPrevistas(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleCancel}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
