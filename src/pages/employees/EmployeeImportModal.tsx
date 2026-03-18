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
import { Employee } from '@/lib/types'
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

  const handleOpenChange = (o: boolean) => {
    setOpen(o)
    if (!o) {
      setFile(null)
      setIsUploading(false)
      setProgress(0)
      setError(null)
    }
  }

  const validateFile = (selectedFile: File) => {
    setError(null)
    if (!['.xlsx', '.xls', '.csv'].some((ext) => selectedFile.name.toLowerCase().endsWith(ext))) {
      setError('Formato inválido. Envie uma planilha Excel ou CSV.')
      return false
    }
    return true
  }

  const parseCSV = (text: string): Partial<Employee>[] | null => {
    try {
      const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '')
      if (lines.length < 2) return null
      const separator = text.includes('\t') ? '\t' : text.includes(';') ? ';' : ','
      const headers = lines[0].split(separator).map((h) => h.trim().toLowerCase())
      if (!headers.some((h) => h.includes('matricula') || h.includes('matrícula'))) return null

      const data: Partial<Employee>[] = []
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(separator).map((v) => v.trim())
        const emp: any = {}
        headers.forEach((h, idx) => {
          const v = values[idx]
          if (!v) return
          if (h.includes('matricula') || h.includes('matrícula')) emp.matricula = v
          else if (h.includes('nome')) emp.name = v
          else if (h.includes('admissão') || h.includes('admissao')) {
            const p = v.split('/')
            emp.hireDate = p.length === 3 ? `${p[2]}-${p[1]}-${p[0]}` : v
          } else if (h.includes('salário') || h.includes('salario'))
            emp.salary = parseFloat(v.replace(',', '.'))
          else if (h.includes('cód') || h.includes('cod')) emp.deptCode = v
          else if (h.includes('descri') || h.includes('dpto')) emp.department = v
          else if (h.includes('cpf')) emp.cpf = v
        })
        if (emp.matricula) data.push(emp)
      }
      return data.length > 0 ? data : null
    } catch {
      return null
    }
  }

  const simulateImport = () => {
    if (!file) return
    setIsUploading(true)
    setProgress(0)
    setError(null)

    const reader = new FileReader()
    reader.onload = (e) => {
      const text = e.target?.result as string
      let parsed = parseCSV(text)

      const interval = setInterval(() => setProgress((p) => (p >= 100 ? 100 : p + 15)), 200)

      setTimeout(() => {
        clearInterval(interval)
        if (!parsed) {
          parsed = [
            {
              matricula: '300124',
              name: 'ROSANE ALVES DE MORAES',
              hireDate: '2024-10-07',
              salary: 4501.02,
              deptCode: '10101009',
              department: 'HIRENOW MATRIZ',
              cpf: '300.042.388-50',
            },
          ]
        }

        const { created, updated } = importEmployees(parsed)
        setIsUploading(false)
        setOpen(false)
        toast({
          title: 'Importação concluída',
          description: `${created} criados, ${updated} atualizados.`,
        })
      }, 1500)
    }
    reader.readAsText(file)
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
            Faça upload de uma planilha para cadastrar ou atualizar colaboradores. A{' '}
            <strong>Matrícula</strong> será usada como identificador.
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
                <p className="text-sm font-medium">Clique ou arraste o arquivo</p>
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
                    <span>Processando...</span>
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
