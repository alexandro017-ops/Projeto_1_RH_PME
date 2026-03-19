import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function PurchaseOptionsModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Opções de Compra</DialogTitle>
        </DialogHeader>
        <div className="py-6 text-center text-muted-foreground text-sm">
          Módulo de gestão de fornecedores e integrações de compra (Em desenvolvimento).
        </div>
      </DialogContent>
    </Dialog>
  )
}
