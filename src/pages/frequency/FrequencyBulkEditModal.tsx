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
  const [horasTrabalhadasDias, setHorasTrabalhadasDias] = useState('')
  const [motivos, setMotivos] = useState('')

  const updateFrequencyRecords = useHrStore((state) => state.updateFrequencyRecords)
  const { toast } = useToast()

  const handleSave = () => {
    const dataToUpdate: any = {}
    if (horasTrabalhadasDias) dataToUpdate.horasTrabalhadasDias = horasTrabalhadasDias
    if (motivos) dataToUpdate.motivos = motivos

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

    setHorasTrabalhadasDias('')
    setMotivos('')
    onOpenChange(false)
    onClearSelection()
  }

  const handleCancel = () => {
    setHorasTrabalhadasDias('')
    setMotivos('')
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
            <Label htmlFor="horasTrabalhadasDias">Horas Trabalhadas (dias)</Label>
            <Input
              id="horasTrabalhadasDias"
              placeholder="Ex: 18"
              value={horasTrabalhadasDias}
              onChange={(e) => setHorasTrabalhadasDias(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="motivos">Motivo(s) / Observações</Label>
            <Input
              id="motivos"
              placeholder="Ex: Ajuste manual"
              value={motivos}
              onChange={(e) => setMotivos(e.target.value)}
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
