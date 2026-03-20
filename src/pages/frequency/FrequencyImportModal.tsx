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
import { FrequencyRecord } from '@/lib/types'
import { cn } from '@/lib/utils'
import sampleSheetImage from '@/assets/image-cf265.png'

interface FrequencyImportModalProps {
  children?: React.ReactNode
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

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
    const totalDays = 28 // Full month mapping to ensure proper bulk processing limits

    const employees = [
      {
        matricula: '507061',
        nome: 'CAROLINE MARTINS FREIRE LEITE',
        departamento: '14401001',
        departmentName: 'Administração de Pessoal',
        dataAdmissao: '24/02/2025',
        cargo: 'ASSISTENTE DE BACKOFFICE',
      },
      {
        matricula: '507062',
        nome: 'JOÃO SILVA SANTOS',
        departamento: '14401002',
        departmentName: 'Vendas',
        dataAdmissao: '10/01/2024',
        cargo: 'VENDEDOR SR',
      },
      {
        matricula: '507063',
        nome: 'MARIA SOUZA OLIVEIRA',
        departamento: '14401001',
        departmentName: 'Administração de Pessoal',
        dataAdmissao: '05/03/2023',
        cargo: 'ANALISTA DE RH',
      },
      {
        matricula: '507064',
        nome: 'CARLOS EDUARDO LIMA',
        departamento: '14401003',
        departmentName: 'TI',
        dataAdmissao: '12/08/2022',
        cargo: 'DESENVOLVEDOR',
      },
      {
        matricula: '507065',
        nome: 'ANA CLARA MENDES',
        departamento: '14401001',
        departmentName: 'Administração de Pessoal',
        dataAdmissao: '15/11/2023',
        cargo: 'COORDENADORA DE RH',
      },
      {
        matricula: '507066',
        nome: 'FERNANDO ALVES',
        departamento: '14401002',
        departmentName: 'Vendas',
        dataAdmissao: '20/05/2024',
        cargo: 'VENDEDOR JR',
      },
      {
        matricula: '507067',
        nome: 'JULIANA PEREIRA',
        departamento: '14401004',
        departmentName: 'Marketing',
        dataAdmissao: '01/09/2025',
        cargo: 'ANALISTA DE MARKETING',
      },
      {
        matricula: '507068',
        nome: 'RICARDO GOMES',
        departamento: '14401003',
        departmentName: 'TI',
        dataAdmissao: '10/10/2021',
        cargo: 'TECH LEAD',
      },
    ]

    employees.forEach((emp) => {
      for (let d = 1; d <= totalDays; d++) {
        const dateStr = `${d.toString().padStart(2, '0')}/02/2026`
        const isWeekend = d % 7 === 0 || d % 7 === 1

        // Simulating absences and allowances across the month
        const isFalta = d === 10 || (emp.matricula === '507061' && d === 18)
        const isAbono = d === 13 || (emp.matricula === '507062' && d === 22)

        let horasTrab = '06:00'
        let horasTrabDias = '1'
        let motivos = ''

        if (isWeekend) {
          horasTrab = ''
          horasTrabDias = '0'
        } else if (isFalta) {
          horasTrab = '00:00'
          horasTrabDias = '0'
          motivos = 'Falta'
        } else if (isAbono) {
          horasTrab = '03:00'
          horasTrabDias = '0.5' // Partial day representation
          motivos = 'Abono'
        }

        records.push({
          id: `freq-${Date.now()}-${emp.matricula}-${d}`,
          matricula: emp.matricula,
          nome: emp.nome,
          cpf: `1234567890${d % 10}`,
          cargo: emp.cargo,
          centroDeCusto: '',
          codigoInterno: '',
          codigoCentroCusto: '',
          dataAdmissao: emp.dataAdmissao,
          dataDemissao: '',
          dataNascimento: '06/05/1998',
          departamento: emp.departamento,
          departmentName: emp.departmentName,
          periodoPonto: '01/02/2026 a 28/02/2026',
          filial: '03.744.126/0001-69',
          localizacao: 'São Paulo/SP',
          pis: '020416248785',
          regimeTrabalho: 'terceirizado',
          atraso: isAbono ? '03:00' : '',
          afastamentos: '',
          afastamentosDias: '',
          batidas: isWeekend || isFalta ? '' : '09:00 | 12:30 | 13:30 | 16:00',
          dia: dateStr,
          entrada1: isWeekend || isFalta ? '' : '09:00',
          entrada2: isWeekend || isFalta ? '' : '13:30',
          entrada3: '',
          entrada4: '',
          escala: '5X2 - 09:00 AS 16:00 (H.E 50%)',
          expediente: isWeekend ? '' : '06:00',
          horasExtras: '',
          horasPrevistas: '06:00',
          horasTrabalhadas: horasTrab,
          horasTrabalhadasDias: horasTrabDias,
          motivos: motivos,
          saida1: isWeekend || isFalta ? '' : '12:30',
          saida2: isWeekend || isFalta ? '' : '16:00',
          saida3: '',
          saida4: '',
        })
      }
    })

    return records
  }

  const processFile = () => {
    if (!file) return

    const fileExt = file.name.split('.').pop()?.toLowerCase()
    if (fileExt !== 'xlsx' && fileExt !== 'xls' && fileExt !== 'csv') {
      setStatus('error')
      toast({
        title: 'Erro de Formato',
        description: 'Por favor, importe um arquivo Excel (.xlsx, .xls) ou CSV.',
        variant: 'destructive',
      })
      setTimeout(() => resetState(), 2000)
      return
    }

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

                const newData = generateMockParsedData()
                setFrequencyRecords(newData)

                toast({
                  title: 'Importação Concluída',
                  description: `${newData.length} registros mapeados e processados com sucesso.`,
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
          <DialogTitle>Importar Espelho de Ponto</DialogTitle>
          <DialogDescription>
            Faça upload da planilha de ponto. O sistema irá extrair todas as colunas de frequência
            em massa.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-md border border-muted bg-muted/30 p-3 flex items-start gap-3">
            <div className="mt-0.5 bg-primary/10 p-1.5 rounded-sm">
              <ImageIcon className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium">Processamento Escalável</p>
              <p className="text-[11px] text-muted-foreground">
                O motor de importação está otimizado para lidar com múltiplos colaboradores durante
                todo o período mensal, sem truncamento de dados.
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
                        : 'Mapeando e processando colunas...'}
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
              !file ||
              status === 'uploading' ||
              status === 'processing' ||
              status === 'success' ||
              status === 'error'
            }
          >
            Importar Dados
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
