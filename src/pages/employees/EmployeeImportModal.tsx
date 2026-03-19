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
import useHrStore from '@/stores/useHrStore'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const { importEmployees } = useHrStore()
  const [isUploading, setIsUploading] = useState(false)

  const handleImport = () => {
    setIsUploading(true)
    setTimeout(() => {
      // Simulate bulk importing missing employees correctly mapped
      const mockData = [
        {
          matricula: 'EMP-005',
          name: 'Lucas Ferreira',
          department: 'Tecnologia',
          role: 'DevOps',
          status: 'Ativo',
          salary: 7000,
          escala: '12x36',
        },
        {
          matricula: 'EMP-006',
          name: 'Amanda Rocha',
          department: 'Recursos Humanos',
          role: 'Analista de DP',
          status: 'Ativo',
          salary: 4500,
          escala: '2ª A 6ª',
        },
        {
          matricula: 'EMP-007',
          name: 'Roberto Almeida',
          department: 'Vendas',
          role: 'Executivo Comercial',
          status: 'Ativo',
          salary: 5600,
          escala: '2ª A 6ª',
        },
      ]

      const res = importEmployees(mockData as any)
      setIsUploading(false)

      toast({
        title: 'Importação concluída',
        description: `${res.created} novos colaboradores inseridos, ${res.updated} atualizados com sucesso.`,
      })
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
