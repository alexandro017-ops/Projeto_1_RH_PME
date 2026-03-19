import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function BenefitFormModal({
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
          <DialogTitle>Novo Benefício</DialogTitle>
        </DialogHeader>
        <div className="py-6 text-center text-muted-foreground text-sm">
          Formulário de cadastro de novo plano ou operadora (Em desenvolvimento).
        </div>
      </DialogContent>
    </Dialog>
  )
}
