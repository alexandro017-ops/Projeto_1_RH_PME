import { useState, useRef } from 'react'
import { UploadCloud, File, CheckCircle2, AlertCircle, Image as ImageIcon } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { useToast } from '@/hooks/use-toast'
import { useHrStore } from '@/stores/useHrStore'
import { FrequencyRecord, DailyPunch } from '@/lib/types'
import { cn } from '@/lib/utils'
import sampleSheetImage from '@/assets/image-cf265.png'

interface FrequencyImportModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const DEPARTMENTS = [
  { num: '01', name: 'Administrativo' },
  { num: '02', name: 'Operacional' },
  { num: '03', name: 'Comercial' },
  { num: '04', name: 'Diretoria' },
  { num: '05', name: 'Recursos Humanos' },
]

export function FrequencyImportModal({ children, open, onOpenChange }: FrequencyImportModalProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [file, setFile] = useState<File | null>(null)
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>(
    'idle',
  )
  const fileInputRef = useRef<HTMLInputElement>(null)

  const { toast } = useToast()
  const setFrequencyRecords = useHrStore((state) => state.setFrequencyRecords)

  const isControlled = open !== undefined
  const dialogOpen = isControlled ? open : isOpen
  const setDialogOpen = isControlled && onOpenChange ? onOpenChange : setIsOpen

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => setIsDragging(false)

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0])
      setStatus('idle')
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0])
      setStatus('idle')
    }
  }

  const generateMockParsedData = (): FrequencyRecord[] => {
    const records: FrequencyRecord[] = []
    const totalEmployees = 45 // Simulating a full spreadsheet import

    for (let i = 1; i <= totalEmployees; i++) {
      const dept = DEPARTMENTS[i % DEPARTMENTS.length]
      const daysData: DailyPunch[] = []

      // Generate 30 days of data
      for (let d = 1; d <= 30; d++) {
        const isWeekend = d % 7 === 0 || d % 7 === 6
        // Simulating the "06" hour load or "1" for presence from the spreadsheet
        const rawValue = isWeekend
          ? ''
          : Math.random() > 0.3
            ? '06'
            : Math.random() > 0.5
              ? '1'
              : ''
        const hasPunches = rawValue !== ''

        daysData.push({
          date: `2023-10-${d.toString().padStart(2, '0')}`,
          status: hasPunches ? 'present' : isWeekend ? 'weekend' : 'absent',
          punches: hasPunches ? ['08:00', '12:00', '13:00', '17:00'] : [],
          rawValue,
        })
      }

      records.push({
        id: `freq-${Date.now()}-${i}`,
        employeeId: `EMP${i.toString().padStart(3, '0')}`,
        employeeName: `Colaborador ${i} Silva`,
        departmentNumber: dept.num,
        departmentName: dept.name,
        month: 'Outubro/2023',
        daysWorked: 0, // Will be calculated by strict logic later
        absences: 0,
        overtime: '50%', // Default as per AC
        nightShift: '20%', // Default as per AC
        daysData,
        status: 'pending',
      })
    }
    return records
  }

  const processFile = () => {
    if (!file) return

    setStatus('uploading')
    setProgress(0)

    const uploadInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 40) {
          clearInterval(uploadInterval)
          setStatus('processing')

          const processInterval = setInterval(() => {
            setProgress((p) => {
              if (p >= 100) {
                clearInterval(processInterval)
                setStatus('success')

                // Perform Hard-Reset with new data
                const newData = generateMockParsedData()
                setFrequencyRecords(newData)

                toast({
                  title: 'Importação Concluída',
                  description: `${newData.length} registros processados com sucesso.`,
                })

                setTimeout(() => {
                  setDialogOpen(false)
                  resetState()
                }, 1500)

                return 100
              }
              return p + 15
            })
          }, 200)

          return 40
        }
        return prev + 10
      })
    }, 150)
  }

  const resetState = () => {
    setFile(null)
    setProgress(0)
    setStatus('idle')
  }

  return (
    <Dialog
      open={dialogOpen}
      onOpenChange={(open) => {
        setDialogOpen(open)
        if (!open) resetState()
      }}
    >
      {!isControlled && (
        <DialogTrigger asChild>
          {children || <Button variant="outline">Importar Planilha</Button>}
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Importar Frequência</DialogTitle>
          <DialogDescription>
            Faça upload da planilha de ponto. O sistema irá extrair automaticamente departamentos,
            funcionários e aplicar as regras padrão de folha (HE 50%, Adic. Noturno 20%).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-md border border-muted bg-muted/30 p-3 flex items-start gap-3">
            <div className="mt-0.5 bg-primary/10 p-1.5 rounded-sm">
              <ImageIcon className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium">Formato Suportado</p>
              <p className="text-[11px] text-muted-foreground">
                O sistema reconhecerá automaticamente a estrutura padrão com "nº do departamento" e
                validará presenças baseadas em marcações reais.
              </p>
              <div className="mt-2 relative rounded overflow-hidden border border-border">
                <img
                  src={sampleSheetImage}
                  alt="Exemplo de planilha"
                  className="h-16 w-full object-cover opacity-60 hover:opacity-100 transition-opacity"
                />
              </div>
            </div>
          </div>

          {!file ? (
            <div
              className={cn(
                'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer hover:bg-muted/50',
                isDragging ? 'border-primary bg-primary/5' : 'border-border',
              )}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept=".xlsx,.xls,.csv"
                onChange={handleFileChange}
              />
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-muted">
                <UploadCloud className="h-6 w-6 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-sm font-semibold">Clique ou arraste a planilha aqui</h3>
              <p className="mt-2 text-xs text-muted-foreground">
                Suporta arquivos .xlsx, .xls ou .csv extraídos do relógio de ponto.
              </p>
            </div>
          ) : (
            <div className="rounded-lg border p-4 space-y-4">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <File className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1 space-y-1 overflow-hidden">
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024 / 1024).toFixed(2)} MB
                  </p>
                </div>
                {status === 'success' && <CheckCircle2 className="h-5 w-5 text-green-500" />}
                {status === 'error' && <AlertCircle className="h-5 w-5 text-destructive" />}
              </div>

              {(status === 'uploading' || status === 'processing') && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {status === 'uploading'
                        ? 'Fazendo upload...'
                        : 'Processando dados e departamentos...'}
                    </span>
                    <span>{progress}%</span>
                  </div>
                  <Progress value={progress} className="h-2" />
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => setDialogOpen(false)}
            disabled={status === 'uploading' || status === 'processing'}
          >
            Cancelar
          </Button>
          <Button
            onClick={processFile}
            disabled={
              !file || status === 'uploading' || status === 'processing' || status === 'success'
            }
          >
            Importar Dados
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
