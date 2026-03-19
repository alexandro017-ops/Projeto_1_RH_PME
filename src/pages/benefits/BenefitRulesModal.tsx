import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

export function BenefitRulesModal({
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
          <DialogTitle>Regras de Benefícios</DialogTitle>
        </DialogHeader>
        <div className="py-6 text-center text-muted-foreground text-sm">
          Módulo de configuração de regras avançadas (Em desenvolvimento).
        </div>
      </DialogContent>
    </Dialog>
  )
}
