import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useToast } from '@/hooks/use-toast'
import { UploadCloud, Loader2, FileText, CheckCircle2, AlertCircle } from 'lucide-react'
import useHrStore from '@/stores/useHrStore'
import { CustomerRule } from '@/lib/types'
import { cn, parseCSVLine } from '@/lib/utils'
import { COLUMNS } from '../CustomerParticularities'

export function CustomerRulesImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const { importCustomerRules } = useHrStore()
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [importSuccess, setImportSuccess] = useState<{ created: number; updated: number } | null>(
    null,
  )
  const [isDragging, setIsDragging] = useState(false)

  const normalizeStr = (s: string) => s.replace(/º/g, '°').trim().toUpperCase()

  const parseData = (text: string) => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
    if (lines.length < 2) return { data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] }

    let headerIdx = -1
    // Scan up to 50 lines to find the header row, perfect for handling initial descriptive rows
    for (let i = 0; i < Math.min(lines.length, 50); i++) {
      const upperLine = normalizeStr(lines[i])
      if (upperLine.includes('N° DEPARTAMENTO') || upperLine.includes('DEPARTAMENTO')) {
        headerIdx = i
        break
      }
    }

    if (headerIdx === -1) {
      return {
        data: [],
        errors: [
          'Coluna "Nº DEPARTAMENTO" é obrigatória para o mapeamento e não foi encontrada no cabeçalho.',
        ],
      }
    }

    const firstLine = lines[headerIdx]
    let separator = ','
    if (firstLine.includes('\t')) separator = '\t'
    else if (firstLine.includes(';')) separator = ';'

    const headers = parseCSVLine(firstLine, separator).map((h) => normalizeStr(h))
    const indices: Record<string, number> = {}

    COLUMNS.forEach((col) => {
      const searchCol = normalizeStr(col)
      indices[col] = headers.findIndex((h) => h === searchCol)
    })

    const idxDpto = indices['Nº DEPARTAMENTO']
    if (idxDpto === -1) {
      return { data: [], errors: ['Coluna "Nº DEPARTAMENTO" é obrigatória para o mapeamento.'] }
    }

    const parsedData: Partial<CustomerRule>[] = []
    const errors: string[] = []

    // Use robust CSV parsing for high volume rows containing internal commas/quotes
    for (let i = headerIdx + 1; i < lines.length; i++) {
      const columns = parseCSVLine(lines[i], separator).map((c) => c.trim().replace(/^"|"$/g, ''))
      if (columns.length < 2) continue

      const rule: Partial<CustomerRule> = {}
      COLUMNS.forEach((col) => {
        const idx = indices[col]
        if (idx !== -1 && columns[idx]) {
          rule[col] = columns[idx]
        }
      })

      if (rule['Nº DEPARTAMENTO']) {
        parsedData.push(rule)
      } else {
        errors.push(`Linha ${i + 1}: Nº Departamento vazio.`)
      }
    }

    return { data: parsedData, errors }
  }

  const handleFile = async (file: File) => {
    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
      setIsUploading(true)
      try {
        const loadXLSX = () =>
          new Promise<any>((resolve, reject) => {
            if ((window as any).XLSX) return resolve((window as any).XLSX)
            const script = document.createElement('script')
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js'
            script.onload = () => resolve((window as any).XLSX)
            script.onerror = reject
            document.head.appendChild(script)
          })

        const XLSX = await loadXLSX()
        const buffer = await file.arrayBuffer()
        const workbook = XLSX.read(buffer, { type: 'array' })
        const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
        const csv = XLSX.utils.sheet_to_csv(firstSheet, { FS: '\t' })

        setPastedData(csv)
        setIsUploading(false)
        toast({
          title: 'Planilha Carregada',
          description: 'Dados extraídos nativamente com sucesso. Clique em Processar Importação.',
        })
      } catch (err) {
        setIsUploading(false)
        toast({
          title: 'Erro de Leitura',
          description: 'Falha ao analisar arquivo Excel. Tente colar os dados.',
          variant: 'destructive',
        })
      }
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setPastedData(text)
    }
    reader.readAsText(file)
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) handleFile(file)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(true)
  }
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
  }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) handleFile(file)
  }

  const handleImport = () => {
    if (!pastedData.trim()) {
      return toast({
        title: 'Aviso',
        description: 'Por favor, insira ou carregue os dados da planilha.',
        variant: 'destructive',
      })
    }

    setIsUploading(true)
    setImportErrors([])
    setImportSuccess(null)

    // setTimeout to prevent UI freezing on massive bulk imports
    setTimeout(() => {
      const { data, errors } = parseData(pastedData)

      if (data.length > 0) {
        const res = importCustomerRules(data)
        setImportSuccess(res)
        toast({
          title: 'Importação concluída',
          description: `${res.created} novas regras criadas e ${res.updated} atualizadas com sucesso.`,
        })
      }

      if (errors.length > 0) {
        setImportErrors(errors)
      } else if (data.length === 0) {
        setImportErrors(['Nenhum dado válido encontrado para importar.'])
      }

      setIsUploading(false)
    }, 100)
  }

  const loadSampleData = () => {
    setPastedData(`Relatório de Configurações Extraídas do Sistema
Gerado em: 01/10/2024
Nº DEPARTAMENTO\tNOME\tHORAS EXTRAS\tADICIONAL NOTURNO\tRELATÓRIO DE CATRACA\tPERICULOSIDADE
429\tAET BRASIL SERVICOS\t80%\t20%\tSIM\t30%
22401001\tALEA VIVO\t60%\t25%\tNÃO\t0%
8899\tNOVO CLIENTE TESTE\t100%\t30%\tSIM\t30%`)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) {
          setPastedData('')
          setImportErrors([])
          setImportSuccess(null)
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <UploadCloud className="h-4 w-4" /> Importar Configurações
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Importar Matriz de Regras (Excel)</DialogTitle>
          <DialogDescription>
            Faça upload ou cole a planilha com a Matriz de Regras e Particularidades dos clientes. O
            sistema é otimizado para lidar com volumes em massa (ex: +980 linhas).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
          <div
            className={cn(
              'flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-6 rounded-lg border-2 border-dashed transition-colors',
              isDragging ? 'border-primary bg-primary/5' : 'border-border',
            )}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <div className="flex-1 w-full flex flex-col items-center sm:items-start text-center sm:text-left">
              <UploadCloud className="h-8 w-8 text-muted-foreground mb-2" />
              <Label htmlFor="rules-file-upload" className="mb-2 block cursor-pointer">
                Arraste um arquivo (.xlsx, .csv) ou clique para selecionar
              </Label>
              <Input
                id="rules-file-upload"
                type="file"
                accept=".csv, .txt, .tsv, .xlsx, .xls"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="w-full bg-background hidden"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => document.getElementById('rules-file-upload')?.click()}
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
                <FileText className="mr-2 h-4 w-4" /> Carregar Amostra
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Área de Transferência (Cole os dados aqui)</Label>
            <textarea
              className="flex min-h-[160px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-mono whitespace-pre"
              value={pastedData}
              onChange={(e) => setPastedData(e.target.value)}
              placeholder="Ex: Nº DEPARTAMENTO&#9;NOME&#9;HORAS EXTRAS..."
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
                <CheckCircle2 className="h-4 w-4" /> Importação Concluída com Sucesso
              </div>
              <p className="mt-1 ml-6">
                {importSuccess.created} novos registros criados e {importSuccess.updated} registros
                existentes atualizados.
              </p>
            </div>
          )}
        </div>

        <DialogFooter className="shrink-0 pt-4 border-t">
          <Button variant="outline" onClick={() => setOpen(false)} disabled={isUploading}>
            {importSuccess ? 'Fechar' : 'Cancelar'}
          </Button>
          {!importSuccess && (
            <Button onClick={handleImport} disabled={isUploading || !pastedData.trim()}>
              {isUploading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando Lote...
                </>
              ) : (
                'Processar Importação'
              )}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
