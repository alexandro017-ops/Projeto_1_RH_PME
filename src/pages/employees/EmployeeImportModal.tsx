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
import { Employee } from '@/lib/types'

export function EmployeeImportModal() {
  const [open, setOpen] = useState(false)
  const { toast } = useToast()
  const { importEmployees } = useHrStore()
  const [isUploading, setIsUploading] = useState(false)
  const [pastedData, setPastedData] = useState('')
  const [importErrors, setImportErrors] = useState<string[]>([])
  const [importSuccess, setImportSuccess] = useState<{ created: number; updated: number } | null>(
    null,
  )

  const parseData = (text: string) => {
    const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0)
    if (lines.length < 2) return { data: [], errors: ['Dados insuficientes ou sem cabeçalho.'] }

    const firstLine = lines[0]
    let separator = ','
    if (firstLine.includes('\t')) separator = '\t'
    else if (firstLine.includes(';')) separator = ';'

    const normalize = (s: string) =>
      s
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
    const headers = firstLine.split(separator).map(normalize)

    const getIdx = (keywords: string[]) =>
      headers.findIndex((h) => keywords.some((k) => h.includes(k)))

    const idxMatricula = getIdx(['matricula', 'mat'])
    const idxNome = getIdx(['nome'])
    const idxAdmissao = getIdx(['admissao', 'data'])
    const idxSalario = getIdx(['salario', 'valor'])
    const idxCodDpto = getIdx(['cod dpto', 'codigo dpto', 'cod depto', 'cod'])
    const idxDescDpto = getIdx([
      'desc dpto',
      'descricao dpto',
      'descricao depto',
      'departamento',
      'dpto',
    ])
    const idxCpf = getIdx(['cpf'])
    const idxEscala = getIdx(['escala'])

    if (idxMatricula === -1 || idxNome === -1) {
      return { data: [], errors: ['Colunas obrigatórias não encontradas: Matrícula e Nome.'] }
    }

    const parsedData: Partial<Employee>[] = []
    const errors: string[] = []

    for (let i = 1; i < lines.length; i++) {
      const columns = lines[i].split(separator).map((c) => c.trim().replace(/^"|"$/g, ''))
      if (columns.length < 2) continue

      const matricula = columns[idxMatricula]
      const nome = columns[idxNome]

      if (!matricula || !nome) {
        errors.push(`Linha ${i + 1}: Matrícula ou Nome ausentes.`)
        continue
      }

      let hireDate = ''
      if (idxAdmissao !== -1 && columns[idxAdmissao]) {
        const dateStr = columns[idxAdmissao]
        const parts = dateStr.split('/')
        if (parts.length === 3) {
          hireDate = `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
        } else {
          hireDate = dateStr
        }
      }

      let salary = undefined
      if (idxSalario !== -1 && columns[idxSalario]) {
        let salStr = columns[idxSalario].replace(/R\$|\s/g, '')
        // Handles 2242.590000 or 2.242,59
        if (salStr.includes(',') && salStr.includes('.')) {
          salStr = salStr.replace(/\./g, '').replace(',', '.')
        } else if (salStr.includes(',')) {
          salStr = salStr.replace(',', '.')
        }
        const parsedSal = parseFloat(salStr)
        if (!isNaN(parsedSal)) salary = parsedSal
      }

      parsedData.push({
        matricula,
        name: nome,
        ...(hireDate && { hireDate }),
        ...(salary !== undefined && { salary }),
        ...(idxCodDpto !== -1 && columns[idxCodDpto] && { deptCode: columns[idxCodDpto] }),
        ...(idxDescDpto !== -1 && columns[idxDescDpto] && { department: columns[idxDescDpto] }),
        ...(idxCpf !== -1 && columns[idxCpf] && { cpf: columns[idxCpf] }),
        ...(idxEscala !== -1 && columns[idxEscala] && { escala: columns[idxEscala] }),
      })
    }

    return { data: parsedData, errors }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const text = event.target?.result as string
      setPastedData(text)
    }
    reader.readAsText(file)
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

    setTimeout(() => {
      const { data, errors } = parseData(pastedData)

      if (data.length > 0) {
        const res = importEmployees(data)
        setImportSuccess(res)
        toast({
          title: 'Importação concluída',
          description: `${res.created} novos, ${res.updated} atualizados.`,
        })
      }

      if (errors.length > 0) {
        setImportErrors(errors)
      } else if (data.length === 0) {
        setImportErrors(['Nenhum dado válido encontrado para importar.'])
      }

      setIsUploading(false)
    }, 800)
  }

  const loadSampleData = () => {
    setPastedData(`Matricula\tNome\tAdmissão\tSalário\tCód Dpto\tDescrição Dpto\tCPF\tEscala
506748\tJONATHAN DE OLIVEIRA SANTOS\t02/01/2025\t2242.590000\t14401001\tUNICEF - SP\t14533578748\t12x36
507060\tFELIPE DE OLIVEIRA TORRES MACHA\t24/02/2025\t1621.000000\t14401001\tUNICEF - SP\t06991080128\t2ª A 6ª
507061\tCAROLINE MARTINS FREIRE LEITE\t24/02/2025\t1868.830000\t14401001\tUNICEF - SP\t23004138840\tHíbrido
507129\tMARIA DANIELE QUEIROZ DE MELO\t13/03/2025\t1621.000000\t14401001\tUNICEF - SP\t40928643883\t2ª A 6ª`)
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
        <Button variant="outline">
          <UploadCloud className="mr-2 h-4 w-4" /> Importar Colaboradores
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
        <DialogHeader className="shrink-0">
          <DialogTitle>Importar Colaboradores em Massa</DialogTitle>
          <DialogDescription>
            Faça upload de um arquivo CSV ou cole diretamente os dados do Excel abaixo. O sistema
            mapeará automaticamente as colunas (Matrícula, Nome, Admissão, Salário, Cód Dpto, etc).
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4 overflow-y-auto flex-1 pr-2">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 bg-muted/30 p-4 rounded-lg border border-border">
            <div className="flex-1 w-full">
              <Label htmlFor="file-upload" className="mb-2 block">
                Arquivo (.csv ou .txt)
              </Label>
              <Input
                id="file-upload"
                type="file"
                accept=".csv, .txt, .tsv"
                onChange={handleFileUpload}
                disabled={isUploading}
                className="w-full bg-background"
              />
            </div>
            <div className="flex flex-col gap-1 items-center justify-center pt-6">
              <span className="text-xs text-muted-foreground font-medium uppercase">ou</span>
            </div>
            <div className="pt-6">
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
              placeholder="Ex: Matricula&#9;Nome&#9;Admissão&#9;Salário&#9;Cód Dpto..."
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
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Processando...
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
