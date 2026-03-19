import { useState, useEffect } from 'react'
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
import { FileUp, Table, Loader2 } from 'lucide-react'
import { Progress } from '@/components/ui/progress'

export function PurchaseReportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { toast } = useToast()
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)

  const handleImport = () => {
    setIsUploading(true)
    setProgress(0)

    let currentProgress = 0
    const interval = setInterval(() => {
      currentProgress += 15
      setProgress(currentProgress)

      if (currentProgress >= 100) {
        clearInterval(interval)
        setIsUploading(false)
        toast({
          title: 'Relatório Importado',
          description: '42 registros foram alocados e processados com sucesso.',
        })
        onOpenChange(false)
      }
    }, 300)
  }

  useEffect(() => {
    if (!open) {
      setIsUploading(false)
      setProgress(0)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={(o) => !isUploading && onOpenChange(o)}>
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
            <Input
              type="file"
              accept=".csv, .xlsx, .xls"
              className="cursor-pointer"
              disabled={isUploading}
            />
          </div>

          {isUploading && (
            <div className="space-y-2 mt-2 animate-fade-in">
              <div className="flex justify-between text-xs font-medium text-muted-foreground">
                <span>Processando arquivo e validando dados...</span>
                <span>{Math.min(progress, 100)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={isUploading} className="w-[200px]">
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...
              </>
            ) : (
              <>
                <FileUp className="mr-2 h-4 w-4" /> Confirmar Importação
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
