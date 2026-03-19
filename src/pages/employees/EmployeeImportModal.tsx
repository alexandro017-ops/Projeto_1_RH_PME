import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2 } from 'lucide-react'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const [isUploading, setIsUploading] = useState(false)

  const handleImport = () => {
    setIsUploading(true)
    setTimeout(() => {
      setIsUploading(false)
      toast({ title: 'Importação concluída', description: 'Colaboradores importados com sucesso.' })
      setOpen(false)
    }, 1500)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <UploadCloud className="mr-2 h-4 w-4" /> Importar
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importar Colaboradores</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Input type="file" accept=".csv, .xlsx" disabled={isUploading} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isUploading}>
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={isUploading}>
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Importando...
              </>
            ) : (
              'Importar'
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
