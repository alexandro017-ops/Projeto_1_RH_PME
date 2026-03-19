import { useState, useRef } from 'react'
import { Upload, FileText, X, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export function AbsenceImportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { toast } = useToast()

  const handleClose = () => {
    onOpenChange(false)
    setFile(null)
    setIsUploading(false)
    setProgress(0)
    setError(null)
  }

  const validateFile = (selectedFile: File) => {
    setError(null)
    if (!['.xlsx', '.xls', '.csv'].some((ext) => selectedFile.name.toLowerCase().endsWith(ext))) {
      setError('Formato inválido. Envie uma planilha Excel ou CSV.')
      return false
    }
    return true
  }

  const simulateImport = () => {
    if (!file) return
    setIsUploading(true)
    setProgress(0)
    setError(null)

    const interval = setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 20)), 300)

    setTimeout(() => {
      clearInterval(interval)
      setIsUploading(false)
      handleClose()
      toast({
        title: 'Importação concluída',
        description: `Lançamentos de ausências e faltas processados com sucesso.`,
      })
    }, 2000)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(true) : handleClose())}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Importar Lançamentos de Ausências</DialogTitle>
          <DialogDescription>
            Faça upload de uma planilha do ponto eletrônico com faltas, atrasos e atestados.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {!file ? (
            <div
              className={cn(
                'border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center gap-4 transition-colors cursor-pointer',
                isDragging
                  ? 'border-primary bg-primary/5'
                  : 'border-muted-foreground/25 hover:bg-muted/50',
              )}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                const f = e.dataTransfer.files?.[0]
                if (f && validateFile(f)) setFile(f)
              }}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="rounded-full bg-muted p-3">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">Clique ou arraste o arquivo do ponto</p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f && validateFile(f)) setFile(f)
                }}
                accept=".xlsx,.xls,.csv"
                className="hidden"
              />
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/30">
                <div className="flex items-center gap-3 overflow-hidden">
                  <FileText className="h-8 w-8 text-primary shrink-0" />
                  <div className="overflow-hidden">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {(file.size / 1024).toFixed(1)} KB
                    </p>
                  </div>
                </div>
                {!isUploading && (
                  <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              {isUploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span>Processando espelho de ponto...</span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}
            </div>
          )}
          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Erro</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isUploading}>
            Cancelar
          </Button>
          <Button onClick={simulateImport} disabled={!file || isUploading}>
            {isUploading ? 'Importando...' : 'Iniciar Importação'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
