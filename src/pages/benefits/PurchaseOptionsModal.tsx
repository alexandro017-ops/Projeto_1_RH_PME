import { useState } from 'react'
import { ShoppingCart, Plus, Trash2 } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { useToast } from '@/hooks/use-toast'

interface PurchaseLine {
  id: string
  type: string
  cutoffDate: string
  paymentDate: string
  value: string
}

export function PurchaseOptionsModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { toast } = useToast()
  const [lines, setLines] = useState<PurchaseLine[]>([
    { id: '1', type: 'vr', cutoffDate: '15', paymentDate: '25', value: '45.00' },
  ])

  const addLine = () => {
    setLines([
      ...lines,
      {
        id: Math.random().toString(),
        type: 'vt',
        cutoffDate: '20',
        paymentDate: '01',
        value: '15.00',
      },
    ])
  }

  const handleSave = () => {
    toast({
      title: 'Opções de Compra Salvas',
      description: 'O cronograma de pedidos de benefícios foi atualizado.',
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[700px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Configurar Opções de Compra
          </DialogTitle>
          <DialogDescription>
            Defina as datas de corte e valores para pedidos mensais de benefícios corporativos.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3 text-sm font-medium text-muted-foreground px-2">
            <div>Benefício</div>
            <div>Dia de Corte</div>
            <div>Dia de Pagamento</div>
            <div>Valor Diário (R$)</div>
            <div className="w-8"></div>
          </div>

          <div className="space-y-3">
            {lines.map((line, index) => (
              <div
                key={line.id}
                className="grid grid-cols-[2fr_1fr_1fr_1fr_auto] gap-3 items-center"
              >
                <Select
                  value={line.type}
                  onValueChange={(val) => {
                    const newLines = [...lines]
                    newLines[index].type = val
                    setLines(newLines)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="vr">Vale Refeição (VR)</SelectItem>
                    <SelectItem value="vt">Vale Transporte (VT)</SelectItem>
                    <SelectItem value="va">Vale Alimentação (VA)</SelectItem>
                    <SelectItem value="mobilidade">Mobilidade Flexível</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={line.cutoffDate}
                  onChange={(e) => {
                    const newLines = [...lines]
                    newLines[index].cutoffDate = e.target.value
                    setLines(newLines)
                  }}
                />
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={line.paymentDate}
                  onChange={(e) => {
                    const newLines = [...lines]
                    newLines[index].paymentDate = e.target.value
                    setLines(newLines)
                  }}
                />
                <Input
                  type="number"
                  step="0.01"
                  value={line.value}
                  onChange={(e) => {
                    const newLines = [...lines]
                    newLines[index].value = e.target.value
                    setLines(newLines)
                  }}
                />
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-destructive"
                  onClick={() => setLines(lines.filter((l) => l.id !== line.id))}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button variant="outline" size="sm" onClick={addLine} className="mt-2 text-primary">
            <Plus className="h-4 w-4 mr-2" /> Adicionar Parâmetro de Compra
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Configuração</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
