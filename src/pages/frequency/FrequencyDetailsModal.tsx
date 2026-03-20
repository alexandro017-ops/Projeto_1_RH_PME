import { useEffect, useState } from 'react'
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
import { FrequencyRecord } from '@/lib/types'
import useHrStore from '@/stores/useHrStore'

export function FrequencyDetailsModal({
  record,
  open,
  onOpenChange,
  mode,
}: {
  record: FrequencyRecord | null
  open: boolean
  onOpenChange: (o: boolean) => void
  mode: 'view' | 'edit'
}) {
  const { updateFrequencyRecord } = useHrStore()
  const [formData, setFormData] = useState<Partial<FrequencyRecord>>({})

  useEffect(() => {
    if (record && open) {
      setFormData(record)
    }
  }, [record, open])

  const handleSave = () => {
    if (record) {
      updateFrequencyRecord(record.id, formData)
    }
    onOpenChange(false)
  }

  if (!record) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{mode === 'edit' ? 'Editar' : 'Visualizar'} Detalhes do Ponto</DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-4">
          <div className="space-y-2">
            <Label>Matrícula</Label>
            <Input
              value={formData.matricula || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, matricula: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Nome</Label>
            <Input
              value={formData.nome || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Admissão</Label>
            <Input
              value={formData.dataAdmissao || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, dataAdmissao: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Departamento</Label>
            <Input
              value={formData.departamento || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, departamento: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Localização</Label>
            <Input
              value={formData.localizacao || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, localizacao: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label>Dias Trabalhados (Horas Trabalhadas)</Label>
            <Input
              value={formData.horasTrabalhadasDias || formData.daysWorked || ''}
              disabled={mode === 'view'}
              onChange={(e) => setFormData({ ...formData, horasTrabalhadasDias: e.target.value })}
            />
          </div>
        </div>

        {mode === 'edit' && (
          <DialogFooter>
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button onClick={handleSave}>Salvar Alterações</Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  )
}
