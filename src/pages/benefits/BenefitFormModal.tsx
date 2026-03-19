import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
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

export function BenefitFormModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { toast } = useToast()
  const { addBenefit } = useHrStore()

  const [name, setName] = useState('')
  const [type, setType] = useState('Outros')
  const [value, setValue] = useState('')
  const [description, setDescription] = useState('')

  const handleSave = () => {
    if (!name) {
      toast({ title: 'Erro', description: 'Preencha o nome do benefício.', variant: 'destructive' })
      return
    }

    addBenefit({
      name,
      type: type as any,
      value: Number(value) || 0,
      description: description || 'Sem descrição',
    })

    toast({
      title: 'Benefício Criado',
      description: 'Novo benefício adicionado com sucesso ao portfólio.',
    })
    setName('')
    setType('Outros')
    setValue('')
    setDescription('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Novo Benefício</DialogTitle>
          <DialogDescription>
            Cadastre manualmente um novo benefício para sua empresa.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label>Nome do Benefício</Label>
            <Input
              placeholder="Ex: Vale Cultura"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Tipo</Label>
            <Select value={type} onValueChange={setType}>
              <SelectTrigger>
                <SelectValue placeholder="Selecione o tipo" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Saúde">Saúde</SelectItem>
                <SelectItem value="Alimentação">Alimentação</SelectItem>
                <SelectItem value="Transporte">Transporte</SelectItem>
                <SelectItem value="Mobilidade">Mobilidade</SelectItem>
                <SelectItem value="Outros">Outros</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>Valor Padrão (R$)</Label>
            <Input
              type="number"
              placeholder="0.00"
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label>Descrição / Regra Básica</Label>
            <Input
              placeholder="Detalhes do benefício..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Benefício</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
