import { useState, useRef, useMemo } from 'react'
import { UploadCloud, File, CheckCircle2, AlertCircle, Search } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { useToast } from '@/hooks/use-toast'
import { useHrStore } from '@/stores/useHrStore'
import { FrequencyRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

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
  const [status, setStatus] = useState<
    'idle' | 'uploading' | 'analyzing' | 'pre-analysis' | 'processing' | 'success' | 'error'
  >('idle')

  const [previewData, setPreviewData] = useState<FrequencyRecord[]>([])
  const [analysisStats, setAnalysisStats] = useState({ employees: 0, records: 0, period: '' })

  const [searchTerm, setSearchTerm] = useState('')
  const [scrollTop, setScrollTop] = useState(0)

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

  const generateMockParsedData = async (): Promise<FrequencyRecord[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const records: FrequencyRecord[] = []
        const totalDays = 28
        const numEmployees = 1050

        const baseEmployees = [
          {
            nome: 'CAROLINE MARTINS FREIRE LEITE',
            dep: '14401001',
            dName: 'Adm de Pessoal',
            adm: '24/02/2025',
            cargo: 'ASSISTENTE DE BACKOFFICE',
          },
          {
            nome: 'JOÃO SILVA SANTOS',
            dep: '14401002',
            dName: 'Vendas',
            adm: '10/01/2024',
            cargo: 'VENDEDOR SR',
          },
          {
            nome: 'MARIA SOUZA OLIVEIRA',
            dep: '14401001',
            dName: 'Adm de Pessoal',
            adm: '05/03/2023',
            cargo: 'ANALISTA DE RH',
          },
          {
            nome: 'CARLOS EDUARDO LIMA',
            dep: '14401003',
            dName: 'TI',
            adm: '12/08/2022',
            cargo: 'DESENVOLVEDOR',
          },
        ]

        for (let i = 0; i < numEmployees; i++) {
          const template = baseEmployees[i % baseEmployees.length]
          const matricula = String(507061 + i)

          for (let d = 1; d <= totalDays; d++) {
            const dateStr = `${d.toString().padStart(2, '0')}/02/2026`
            const isWeekend = d % 7 === 0 || d % 7 === 1

            let entrada1 = '-',
              saida1 = '-',
              entrada2 = '-',
              saida2 = '-'
            let batidas = '-',
              horasTrab = '-',
              horasTrabDias = '0',
              motivos = ''

            if (isWeekend) {
              horasTrab = '-'
            } else {
              entrada1 = '09:00'
              saida1 = '12:30'
              entrada2 = '13:30'
              saida2 = '16:00'
              batidas = '09:00 | 12:30 | 13:30 | 16:00'
              horasTrab = '06:00'
              horasTrabDias = '1'
            }

            records.push({
              id: `freq-${matricula}-${d}-${Date.now()}`,
              matricula,
              nome: `${template.nome}${i > 3 ? ` (${i})` : ''}`,
              cargo: template.cargo,
              dataAdmissao: template.adm,
              departamento: template.dep,
              departmentName: template.dName,
              periodoPonto: '01/02/2026 a 28/02/2026',
              localizacao: 'São Paulo/SP',
              dia: dateStr,
              entrada1,
              saida1,
              entrada2,
              saida2,
              batidas,
              horasTrabalhadas: horasTrab,
              horasTrabalhadasDias: horasTrabDias,
              motivos,
              escala: '5X2 - 09:00 AS 16:00',
            })
          }
        }
        resolve(records)
      }, 800)
    })
  }

  const processFile = async () => {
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
        if (prev >= 100) {
          clearInterval(uploadInterval)
          setStatus('analyzing')
          setProgress(0)

          generateMockParsedData().then((data) => {
            const uniqueEmps = new Set(data.map((r) => r.matricula)).size
            setPreviewData(data)
            setAnalysisStats({
              employees: uniqueEmps,
              records: data.length,
              period: '01/02/2026 a 28/02/2026',
            })
            setStatus('pre-analysis')
          })

          return 100
        }
        return prev + 25
      })
    }, 150)
  }

  const confirmImport = () => {
    setStatus('processing')
    setProgress(0)

    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval)
          setStatus('success')

          setFrequencyRecords(previewData)

          toast({
            title: 'Importação Concluída',
            description: `Importação finalizada com sucesso! Processados ${analysisStats.employees} colaboradores.`,
          })

          setTimeout(() => {
            setDialogOpen(false)
            resetState()
          }, 1500)

          return 100
        }
        return p + 20
      })
    }, 150)
  }

  const resetState = () => {
    setFile(null)
    setProgress(0)
    setStatus('idle')
    setPreviewData([])
    setSearchTerm('')
    setScrollTop(0)
  }

  const uniqueEmployees = useMemo(() => {
    const map = new Map<string, { matricula: string; nome: string; departamento: string }>()
    previewData.forEach((record) => {
      if (record.matricula && !map.has(record.matricula)) {
        map.set(record.matricula, {
          matricula: record.matricula,
          nome: record.nome || 'Sem Nome',
          departamento: record.departmentName || record.departamento || 'N/A',
        })
      }
    })
    return Array.from(map.values())
  }, [previewData])

  const filteredEmployees = useMemo(() => {
    if (!searchTerm) return uniqueEmployees
    const lower = searchTerm.toLowerCase()
    return uniqueEmployees.filter(
      (e) => e.nome.toLowerCase().includes(lower) || e.matricula.toLowerCase().includes(lower),
    )
  }, [uniqueEmployees, searchTerm])

  // Virtual List Configuration
  const itemHeight = 64
  const containerHeight = 280
  const totalHeight = filteredEmployees.length * itemHeight
  const startIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - 2)
  const endIndex = Math.min(
    filteredEmployees.length - 1,
    Math.floor((scrollTop + containerHeight) / itemHeight) + 2,
  )
  const visibleEmployees = filteredEmployees.slice(startIndex, endIndex + 1)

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
          <Button variant="outline">Importar Planilha</Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Importar Espelho de Ponto</DialogTitle>
          <DialogDescription>
            Faça upload da planilha. O sistema suporta grandes volumes (1000+ colaboradores).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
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
                Suporta arquivos .xlsx, .xls extraídos do sistema de ponto.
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

              {(status === 'uploading' || status === 'analyzing' || status === 'processing') && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>
                      {status === 'uploading'
                        ? 'Fazendo upload...'
                        : status === 'analyzing'
                          ? 'Analisando e validando estrutura...'
                          : 'Processando registros finais...'}
                    </span>
                    <span>
                      {status === 'analyzing' && progress === 0 ? 'Aguarde' : `${progress}%`}
                    </span>
                  </div>
                  <Progress
                    value={status === 'analyzing' && progress === 0 ? 50 : progress}
                    className="h-2"
                  />
                </div>
              )}

              {status === 'pre-analysis' && (
                <div className="space-y-6 animate-in fade-in zoom-in-95">
                  <div className="bg-primary/5 border border-primary/20 rounded-md p-5 space-y-4">
                    <div className="flex items-center gap-2 text-primary font-medium text-sm">
                      <CheckCircle2 className="h-5 w-5" />
                      <span>Pré-análise Concluída</span>
                      <span className="ml-auto text-xs font-normal text-muted-foreground bg-primary/10 px-2 py-1 rounded-md">
                        Colunas obrigatórias validadas
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div className="bg-background p-4 rounded border border-border/50 shadow-sm">
                        <span className="text-muted-foreground block text-[11px] uppercase tracking-wider mb-1">
                          Quantidade de colaboradores importados
                        </span>
                        <span className="font-bold text-foreground text-xl">
                          {analysisStats.employees}
                        </span>
                      </div>
                      <div className="bg-background p-4 rounded border border-border/50 shadow-sm">
                        <span className="text-muted-foreground block text-[11px] uppercase tracking-wider mb-1">
                          Quantidade de registros
                        </span>
                        <span className="font-bold text-foreground text-xl">
                          {analysisStats.records}
                        </span>
                      </div>
                      <div className="bg-background p-3 rounded border border-border/50 col-span-2">
                        <span className="text-muted-foreground block text-[11px] uppercase tracking-wider mb-1">
                          Período Identificado
                        </span>
                        <span className="font-bold text-foreground">{analysisStats.period}</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-semibold text-foreground">
                        Colaboradores Identificados
                      </h4>
                      <div className="relative w-64">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Buscar por nome ou matrícula..."
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          className="h-9 pl-9 text-xs bg-muted/30"
                        />
                      </div>
                    </div>

                    <div
                      onScroll={(e) => setScrollTop(e.currentTarget.scrollTop)}
                      className="h-[280px] overflow-auto border rounded-md bg-background relative shadow-inner"
                    >
                      {filteredEmployees.length === 0 ? (
                        <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                          Nenhum colaborador encontrado para a busca.
                        </div>
                      ) : (
                        <div style={{ height: totalHeight }} className="w-full relative">
                          {visibleEmployees.map((emp, idx) => {
                            const actualIndex = startIndex + idx
                            const top = actualIndex * itemHeight
                            return (
                              <div
                                key={emp.matricula}
                                style={{ top, height: itemHeight }}
                                className="absolute w-full px-4 py-3 border-b flex items-center justify-between hover:bg-muted/50 transition-colors group"
                              >
                                <div className="flex flex-col gap-1">
                                  <span className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                                    {emp.nome}
                                  </span>
                                  <span className="text-xs text-muted-foreground">
                                    Matrícula: <span className="font-mono">{emp.matricula}</span>
                                  </span>
                                </div>
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] uppercase font-medium bg-muted"
                                >
                                  {emp.departamento}
                                </Badge>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={() => setDialogOpen(false)}
            disabled={status === 'uploading' || status === 'analyzing' || status === 'processing'}
          >
            Cancelar
          </Button>
          <Button
            onClick={status === 'pre-analysis' ? confirmImport : processFile}
            disabled={
              !file ||
              status === 'uploading' ||
              status === 'analyzing' ||
              status === 'processing' ||
              status === 'success' ||
              status === 'error'
            }
          >
            {status === 'pre-analysis' ? 'Confirmar e Salvar' : 'Analisar Arquivo'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
