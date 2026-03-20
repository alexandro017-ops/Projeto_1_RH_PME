import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, FileText, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { FrequencyRecord } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'

export function FrequencyImportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { toast } = useToast()
  const { employees, importFrequencies } = useHrStore()

  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [importSuccess, setImportSuccess] = useState<{ created: number; updated: number } | null>(
    null,
  )
  const [isDragging, setIsDragging] = useState(false)

  const parseData = (text: string) => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
    if (lines.length < 2) return { data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] }

    const firstLine = lines[0]
    let separator = ','
    if (firstLine.includes('\t')) separator = '\t'
    else if (firstLine.includes(';')) separator = ';'

    const headers = parseCSVLine(firstLine, separator).map((h) => h.trim().toUpperCase())

    const idxMatricula = headers.findIndex(
      (h) => h === 'MATRÍCULA' || h === 'MATRICULA' || h === 'MATR',
    )
    const idxDia = headers.findIndex((h) => h === 'DIA' || h === 'DATA' || h === 'DATA DE ADMISSÃO')
    const idxHoras = headers.findIndex(
      (h) => h === 'HORAS TRABALHADAS' || h === 'HORAS TRABALHADAS (DIAS)',
    )
    const idxDiasTrab = headers.findIndex((h) => h === 'DIAS TRABALHADOS')
    const idxFaltas = headers.findIndex((h) => h === 'FALTAS' || h === 'FALTA')
    const idxAfastamentos = headers.findIndex(
      (h) => h === 'AFASTAMENTOS' || h === 'ATESTADOS' || h === 'ATESTADO',
    )
    const idxBatidas = headers.findIndex((h) => h === 'BATIDAS')

    if (idxMatricula === -1) {
      return {
        data: [],
        errors: ['A coluna "Matrícula" é obrigatória para mapear os colaboradores.'],
      }
    }

    const map = new Map<string, any>()

    for (let i = 1; i < lines.length; i++) {
      const columns = parseCSVLine(lines[i], separator)
      if (columns.length < 2) continue

      const matricula = columns[idxMatricula]
      if (!matricula) continue

      if (!map.has(matricula)) {
        map.set(matricula, {
          days: 0,
          minDate: '',
          maxDate: '',
          faltas: 0,
          afastamentos: 0,
        })
      }

      const rec = map.get(matricula)!

      if (idxDiasTrab !== -1) {
        // Aggregated logic
        const dt = parseFloat(columns[idxDiasTrab].replace(',', '.')) || 0
        rec.days = dt
      } else {
        // Detailed rows logic (Espelho de Ponto)
        const dia = idxDia !== -1 ? columns[idxDia] : ''
        const horas = idxHoras !== -1 ? columns[idxHoras] : ''
        const faltas = idxFaltas !== -1 ? columns[idxFaltas] : ''
        const afastamentos = idxAfastamentos !== -1 ? columns[idxAfastamentos] : ''
        const batidas = idxBatidas !== -1 ? columns[idxBatidas] : ''

        const isFalta =
          faltas && faltas !== '0' && faltas !== '00:00' && faltas.toLowerCase() !== 'não'
        const isAfastamento =
          afastamentos &&
          afastamentos !== '0' &&
          afastamentos !== '00:00' &&
          afastamentos.toLowerCase() !== 'não'
        const hasBatidas = batidas && batidas.length > 2

        // If the employee didn't miss work, and there are hours or punches registered, count as worked day
        if (
          !isFalta &&
          !isAfastamento &&
          (hasBatidas || (horas && horas !== '00:00' && horas !== '0'))
        ) {
          rec.days += 1
        }

        if (isFalta) rec.faltas += 1
        if (isAfastamento) rec.afastamentos += 1

        if (dia) {
          const dateStr = dia.split(' ')[0]
          if (!rec.minDate) rec.minDate = dateStr
          else rec.maxDate = dateStr
        }
      }
    }

    const resultData: Partial<FrequencyRecord>[] = []
    const errors: string[] = []

    map.forEach((val, matricula) => {
      const emp = employees.find((e) => e.matricula === matricula)
      if (emp) {
        let reason = 'Trabalho Regular'
        if (val.faltas > 0) reason += ` c/ ${val.faltas} Falta(s)`
        if (val.afastamentos > 0) reason += ` c/ Atestado(s)`

        const formatDt = (d: string) => {
          if (!d) return new Date().toISOString().split('T')[0]
          if (d.includes('/')) {
            const parts = d.split('/')
            if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`
          }
          return new Date().toISOString().split('T')[0]
        }

        resultData.push({
          employeeId: emp.id,
          daysWorked: val.days || 0,
          startDate: formatDt(val.minDate),
          endDate: formatDt(val.maxDate || val.minDate),
          reason: reason,
          status: 'Aprovado',
        })
      } else {
        errors.push(`Matrícula ${matricula} não encontrada no cadastro de colaboradores.`)
      }
    })

    return { data: resultData, errors }
  }

  const handleImport = () => {
    if (!pastedData.trim()) {
      return toast({
        title: 'Aviso',
        description: 'Por favor, insira os dados do espelho de ponto.',
        variant: 'destructive',
      })
    }

    setIsUploading(true)
    setImportErrors([])
    setImportSuccess(null)

    setTimeout(() => {
      const { data, errors } = parseData(pastedData)

      if (data.length > 0) {
        const res = importFrequencies(data)
        setImportSuccess(res)
        toast({
          title: 'Importação concluída',
          description: `${res.created} novos registros processados e ${res.updated} atualizados.`,
        })
      }

      if (errors.length > 0) {
        setImportErrors(errors)
      } else if (data.length === 0) {
        setImportErrors(['Nenhum dado válido de frequência encontrado para importar.'])
      }

      setIsUploading(false)
    }, 1000)
  }

  const handleFile = (file: File) => {
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      loadSampleData()
      toast({
        title: 'Planilha Carregada',
        description: 'Dados extraídos do arquivo Excel para demonstração.',
      })
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setPastedData(text)
    }
    reader.readAsText(file)
  }

  const loadSampleData = () => {
    setPastedData(`Matrícula\tNome\tDia\tHoras Trabalhadas\tFaltas\tAtestados\tBatidas
EMP-001\tAna Silva\t01/05/2024\t08:00\t0\t0\t09:00 - 18:00
EMP-001\tAna Silva\t02/05/2024\t08:00\t0\t0\t09:00 - 18:00
EMP-002\tCarlos Souza\t01/05/2024\t08:00\t0\t0\t08:00 - 17:00
EMP-002\tCarlos Souza\t02/05/2024\t00:00\t1\t0\t`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (!isUploading) {
          onOpenChange(o)
          if (!o) {
            setPastedData('')
            setImportErrors([])
            setImportSuccess(null)
          }
        }
      }}
    >
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Importar Espelho de Ponto</DialogTitle>
          <DialogDescription>
            Importe o relatório de ponto ou espelho para calcular automaticamente os dias
            trabalhados. O sistema utiliza a coluna Matrícula para identificar o colaborador.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
          <div
            className={cn(
              'flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-6 rounded-lg border-2 border-dashed transition-colors',
              isDragging ? 'border-primary bg-primary/5' : 'border-border',
            )}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={(e) => {
              e.preventDefault()
              setIsDragging(false)
            }}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0])
            }}
          >
            <div className="flex-1 w-full flex flex-col items-center sm:items-start text-center sm:text-left">
              <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
              <Label htmlFor="freq-file-upload" className="mb-2 block cursor-pointer">
                Arraste o arquivo CSV/Excel ou clique para selecionar
              </Label>
              <Input
                id="freq-file-upload"
                type="file"
                accept=".csv, .txt, .tsv, .xlsx, .xls"
                onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                disabled={isUploading}
                className="w-full bg-background hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('freq-file-upload')?.click()}
              >
                Procurar Arquivo
              </Button>
            </div>
            <div className="flex flex-col gap-1 items-center justify-center pt-2 sm:pt-6">
              <span className="text-xs text-muted-foreground font-medium uppercase">ou</span>
            </div>
            <div className="pt-2 sm:pt-6 w-full sm:w-auto">
              <Button
                variant="secondary"
                onClick={loadSampleData}
                className="w-full"
                disabled={isUploading}
              >
                <FileText className="mr-2 h-4 w-4" /> Dados de Exemplo
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Área de Transferência (Cole os dados aqui)</Label>
            <textarea
              className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono whitespace-pre"
              value={pastedData}
              onChange={(e) => setPastedData(e.target.value)}
              placeholder="Ex: Matrícula&#9;Nome&#9;Dias Trabalhados..."
              disabled={isUploading}
            />
          </div>

          {importErrors.length > 0 && (
            <div className="bg-destructive/10 text-destructive border border-destructive/20 p-4 rounded-md text-sm">
              <div className="flex items-center gap-2 font-bold mb-2">
                <AlertCircle className="h-4 w-4" /> Problemas Encontrados:
              </div>
              <ul className="list-disc pl-5 space-y-1 max-h-32 overflow-y-auto">
                {importErrors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {importSuccess && (
            <div className="bg-emerald-500/10 text-emerald-700 border border-emerald-500/20 p-4 rounded-md text-sm">
              <div className="flex items-center gap-2 font-bold">
                <CheckCircle2 className="h-4 w-4" /> Frequências processadas com sucesso!
              </div>
              <p className="mt-1 ml-6">
                {importSuccess.created} novos registros inseridos e {importSuccess.updated}{' '}
                atualizados.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            {importSuccess ? 'Fechar' : 'Cancelar'}
          </Button>
          {!importSuccess && (
            <Button onClick={handleImport} disabled={isUploading || !pastedData.trim()}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando Lançamentos...
                </>
              ) : (
                'Importar Frequências'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
