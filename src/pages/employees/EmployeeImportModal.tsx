import { useState, useRef } from 'react'
import { Upload, FileText, X, AlertCircle } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { cn } from '@/lib/utils'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { importEmployees } = useHrStore()
  const { toast } = useToast()

  const resetState = () => {
    setFile(null)
    setIsUploading(false)
    setProgress(0)
    setError(null)
  }

  const handleOpenChange = (o: boolean) => {
    setOpen(o)
    if (!o) resetState()
  }

  const validateFile = (selectedFile: File) => {
    setError(null)
    const validExtensions = ['.xlsx', '.xls']
    const isValid = validExtensions.some((ext) => selectedFile.name.toLowerCase().endsWith(ext))

    if (!isValid) {
      setError('Formato de arquivo inválido. Por favor, envie uma planilha Excel (.xlsx ou .xls).')
      return false
    }
    return true
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && validateFile(selectedFile)) {
      setFile(selectedFile)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files?.[0]
    if (droppedFile && validateFile(droppedFile)) {
      setFile(droppedFile)
    }
  }

  const simulateImport = () => {
    if (!file) return

    setIsUploading(true)
    setProgress(0)
    setError(null)

    const isErrorFile = file.name.toLowerCase().includes('erro')

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval)
          return 100
        }
        return prev + 15
      })
    }, 300)

    setTimeout(() => {
      clearInterval(interval)

      if (isErrorFile) {
        setError('A planilha contém erros na linha 4: O campo obrigatório "Nome" está vazio.')
        setIsUploading(false)
        setProgress(0)
        return
      }

      // Mock parsed data to fulfill the User Story
      const mockData = [
        {
          matricula: 'EMP-001', // Existing -> Update
          name: 'Ana Silva',
          cpf: '123.456.789-00',
          department: 'Tecnologia',
          hireDate: '2023-01-15',
          vtDiario: 22.5,
          vrDiario: 55.0,
        },
        {
          matricula: 'EMP-005', // New -> Create
          name: 'Fernanda Oliveira',
          cpf: '444.555.666-77',
          department: 'Marketing',
          hireDate: '2024-02-10',
          role: 'Designer Senior',
          escala: 'Híbrido',
          vtDiario: 0,
          vrDiario: 45.0,
        },
      ]

      const { created, updated } = importEmployees(mockData)

      setIsUploading(false)
      setOpen(false)

      toast({
        title: 'Importação concluída',
        description: `${created} registros criados e ${updated} atualizados com sucesso.`,
      })
    }, 2500)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Upload className="h-4 w-4" /> Importar Planilha
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Importar Colaboradores</DialogTitle>
          <DialogDescription>
            Faça upload de uma planilha Excel (.xlsx, .xls) para cadastrar ou atualizar
            colaboradores em lote. A <strong>Matrícula</strong> será usada como identificador único.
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
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="rounded-full bg-muted p-3">
                <Upload className="h-6 w-6 text-muted-foreground" />
              </div>
              <div className="text-center">
                <p className="text-sm font-medium">Clique para selecionar ou arraste o arquivo</p>
                <p className="text-xs text-muted-foreground mt-1">
                  Suporta apenas arquivos .xlsx e .xls
                </p>
              </div>
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".xlsx,.xls"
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
                    <span>Processando dados...</span>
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
              <AlertTitle>Erro na validação</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isUploading}>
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
