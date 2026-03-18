import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { FileUp, Table } from 'lucide-react'

export function PurchaseReportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { toast } = useToast()

  const handleImport = () => {
    toast({
      title: 'Relatório Importado',
      description: 'Os dados de compras de benefícios foram atualizados com sucesso.',
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Table className="h-5 w-5 text-primary" />
            Importar Relatório de Compras
          </DialogTitle>
          <DialogDescription>
            Faça upload do arquivo (CSV ou Excel) contendo os dados estruturados para aplicar os
            descontos e rateios.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="text-sm bg-muted/40 p-4 rounded-lg border border-border">
            <p className="font-semibold mb-2 text-foreground">O arquivo deve conter as colunas:</p>
            <ul className="list-disc list-inside text-muted-foreground ml-2 space-y-1">
              <li>Matrícula</li>
              <li>Nome</li>
              <li>Nº do departamento</li>
              <li>Departamento</li>
              <li>Categoria/Tipo (Vale Refeição, Vale Transporte, Mobilidade)</li>
              <li>Data da compra</li>
              <li>Valor da compra</li>
            </ul>
          </div>
          <div className="space-y-2 mt-2">
            <Label>Selecione o arquivo da operadora</Label>
            <Input type="file" accept=".csv, .xlsx, .xls" className="cursor-pointer" />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleImport}>
            <FileUp className="mr-2 h-4 w-4" /> Confirmar Importação
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
