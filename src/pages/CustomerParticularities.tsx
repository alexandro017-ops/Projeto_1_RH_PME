import { useState, useMemo } from 'react'
import { AlertCircle, Download, Search, Settings2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

const COLUMNS = [
  'Nº DEPARTAMENTO',
  'NOME',
  'HORAS EXTRAS',
  'HORAS EXTRAS - 1',
  'HORAS EXTRAS - 2',
  'HORAS EXTRAS - 3',
  'HORAS EXTRAS - 4',
  'HORAS EXTRAS - 5',
  'REGRA HORAS EXTRAS',
  'ADICIONAL NOTURNO',
  'NONA HORA',
  'RELATÓRIO DE CATRACA',
  'DESC VR - %',
  'DESC VR - VALOR',
  'DESC VA - %',
  'DESC VA - VALOR',
  'DESC VT - %',
  'DESC VT - VALOR',
  'FRETADO - %',
  'FRETADO - VALOR',
  'PERICULOSIDADE',
  'INSALUBRIDADE',
  'PRODUTIVIDADE',
  'PREMIAÇÃO',
  'VISITAÇÃO',
  'HORAS PRONTIDÃO',
  'HORAS SOBREAVIS',
  'PRESENTEÍSMO',
  'AJUDA DE CUSTO',
  'PLANO DE SAÚDE - TITULAR',
  'PLANO DE SAÚDE - DEPENDENTE',
  'PLANO ODONTO - TITULAR',
  'PLANO ODONTO - DEPENDENTE',
  'DEVOLUÇÃO - VT',
  'REEMBOLSO - VT',
  'DEVOLUÇÃO - VR',
  'REEMBOLSO - VR',
  'EMPRÉSTIMOS',
]

const mockData: Record<string, string>[] = [
  {
    'Nº DEPARTAMENTO': '429',
    NOME: 'AET BRASIL SERVICOS MARITIMOS LTDA',
    'HORAS EXTRAS': '80%',
    'HORAS EXTRAS - 1': '90%',
    'HORAS EXTRAS - 2': '110%',
    'HORAS EXTRAS - 3': '120%',
    'HORAS EXTRAS - 4': '150%',
    'HORAS EXTRAS - 5': '70%',
    'REGRA HORAS EXTRAS': 'SIM',
    'ADICIONAL NOTURNO': '40%',
    'NONA HORA': '80%',
    'RELATÓRIO DE CATRACA': 'SIM',
    'DESC VR - %': '13,8%',
    'DESC VR - VALOR': '',
    'DESC VA - %': '',
    'DESC VA - VALOR': '',
    'DESC VT - %': '6,00%',
    'DESC VT - VALOR': '',
    'FRETADO - %': '2,00%',
    'FRETADO - VALOR': '',
    PERICULOSIDADE: 'SIM',
    INSALUBRIDADE: 'NÃO',
    PRODUTIVIDADE: 'SIM',
    PREMIAÇÃO: 'SIM',
    VISITAÇÃO: 'SIM',
    'HORAS PRONTIDÃO': 'SIM',
    'HORAS SOBREAVIS': 'NÃO',
    PRESENTEÍSMO: 'SIM',
    'AJUDA DE CUSTO': 'SIM',
    'PLANO DE SAÚDE - TITULAR': 'NÃO',
    'PLANO DE SAÚDE - DEPENDENTE': 'SIM',
    'PLANO ODONTO - TITULAR': 'SIM',
    'PLANO ODONTO - DEPENDENTE': 'NÃO',
    'DEVOLUÇÃO - VT': 'SIM',
    'REEMBOLSO - VT': 'NÃO',
    'DEVOLUÇÃO - VR': 'NÃO',
    'REEMBOLSO - VR': 'SIM',
    EMPRÉSTIMOS: 'NÃO',
  },
  {
    'Nº DEPARTAMENTO': '22401001',
    NOME: 'ALEA VIVO',
    'HORAS EXTRAS': '60%',
    'HORAS EXTRAS - 1': '70%',
    'HORAS EXTRAS - 2': '100%',
    'HORAS EXTRAS - 3': '150%',
    'HORAS EXTRAS - 4': '110%',
    'HORAS EXTRAS - 5': '50%',
    'REGRA HORAS EXTRAS': 'NÃO',
    'ADICIONAL NOTURNO': '35%',
    'NONA HORA': '',
    'RELATÓRIO DE CATRACA': '',
    'DESC VR - %': '1,00',
    'DESC VR - VALOR': '',
    'DESC VA - %': '5,00',
    'DESC VA - VALOR': 'NÃO',
    'DESC VT - %': '',
    'DESC VT - VALOR': 'SIM',
    'FRETADO - %': 'NÃO',
    'FRETADO - VALOR': 'NÃO',
    PERICULOSIDADE: 'SIM',
    INSALUBRIDADE: 'NÃO',
    PRODUTIVIDADE: 'NÃO',
    PREMIAÇÃO: 'SIM',
    VISITAÇÃO: 'NÃO',
    'HORAS PRONTIDÃO': 'NÃO',
    'HORAS SOBREAVIS': 'SIM',
    PRESENTEÍSMO: 'NÃO',
    'AJUDA DE CUSTO': 'NÃO',
    'PLANO DE SAÚDE - TITULAR': 'SIM',
    'PLANO DE SAÚDE - DEPENDENTE': 'NÃO',
    'PLANO ODONTO - TITULAR': 'NÃO',
    'PLANO ODONTO - DEPENDENTE': 'SIM',
    'DEVOLUÇÃO - VT': 'NÃO',
    'REEMBOLSO - VT': 'SIM',
    'DEVOLUÇÃO - VR': 'SIM',
    'REEMBOLSO - VR': '',
    EMPRÉSTIMOS: '',
  },
]

function validateCell(column: string, value: string) {
  const v = value?.trim() || ''
  const mandatory = ['Nº DEPARTAMENTO', 'NOME', 'REGRA HORAS EXTRAS', 'RELATÓRIO DE CATRACA']

  if (mandatory.includes(column) && !v) {
    return { isValid: false, message: 'Violação de política: Campo obrigatório não preenchido' }
  }

  const num = parseFloat(v.replace(',', '.').replace('%', ''))
  if (v && !isNaN(num)) {
    if (column.startsWith('HORAS EXTRAS') && num > 100) {
      return { isValid: false, message: 'Alerta: Hora extra excede o limite de 100%' }
    }
    const percentFields = [
      'DESC VR - %',
      'DESC VA - %',
      'DESC VT - %',
      'FRETADO - %',
      'ADICIONAL NOTURNO',
      'NONA HORA',
    ]
    if (percentFields.includes(column) && (num < 0 || num > 100)) {
      return { isValid: false, message: 'Alerta: Percentual deve estar entre 0% e 100%' }
    }
  }
  return { isValid: true }
}

function renderCellValue(value: string) {
  if (value === 'SIM') {
    return (
      <Badge className="bg-emerald-500 hover:bg-emerald-600 border-transparent text-white rounded-md">
        SIM
      </Badge>
    )
  }
  if (value === 'NÃO') {
    return (
      <Badge variant="secondary" className="text-muted-foreground font-medium rounded-md">
        NÃO
      </Badge>
    )
  }
  return value || <span className="text-muted-foreground/30">-</span>
}

export default function CustomerParticularities() {
  const [searchTerm, setSearchTerm] = useState('')
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    COLUMNS.reduce((acc, col) => ({ ...acc, [col]: true }), {}),
  )

  const activeColumns = useMemo(
    () => COLUMNS.filter((col) => visibleColumns[col]),
    [visibleColumns],
  )

  const filteredData = useMemo(() => {
    return mockData.filter((row) => {
      const dept = (row['Nº DEPARTAMENTO'] || '').toLowerCase()
      const name = (row['NOME'] || '').toLowerCase()
      const term = searchTerm.toLowerCase()
      return dept.includes(term) || name.includes(term)
    })
  }, [searchTerm])

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Particularidade de Clientes</h1>
          <p className="text-muted-foreground">
            Configure as regras de folha de pagamento, benefícios e horários por departamento.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <Settings2 className="mr-2 h-4 w-4" /> Colunas
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 max-h-[60vh] overflow-y-auto">
              <DropdownMenuLabel>Alternar Colunas</DropdownMenuLabel>
              <DropdownMenuSeparator />
              {COLUMNS.map((col) => (
                <DropdownMenuCheckboxItem
                  key={col}
                  checked={visibleColumns[col]}
                  onCheckedChange={(checked) =>
                    setVisibleColumns((prev) => ({ ...prev, [col]: checked }))
                  }
                >
                  {col}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline">
            <Download className="mr-2 h-4 w-4" /> Exportar
          </Button>
        </div>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por departamento ou nome..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10 shadow-sm">
              <TableRow className="hover:bg-transparent">
                {activeColumns.map((col) => (
                  <TableHead
                    key={col}
                    className="whitespace-nowrap text-[10px] font-bold text-foreground/80 uppercase px-4 py-3 border-r border-border/50 last:border-r-0 h-auto"
                  >
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((row, index) => (
                <TableRow key={index} className="hover:bg-muted/30 transition-colors group">
                  {activeColumns.map((col) => {
                    const value = row[col] || ''
                    const { isValid, message } = validateCell(col, value)
                    return (
                      <TableCell
                        key={col}
                        className={cn(
                          'whitespace-nowrap text-xs px-4 py-2.5 border-r border-border/50 last:border-r-0 transition-colors',
                          !isValid && 'bg-destructive/10 group-hover:bg-destructive/15',
                        )}
                      >
                        <div className="flex items-center gap-2 justify-between">
                          <div
                            className={cn('flex-1', !isValid && 'text-destructive font-semibold')}
                          >
                            {renderCellValue(value)}
                          </div>
                          {!isValid && (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <AlertCircle className="h-4 w-4 text-destructive shrink-0 cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="bg-destructive text-destructive-foreground border-destructive">
                                <p>{message}</p>
                              </TooltipContent>
                            </Tooltip>
                          )}
                        </div>
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
              {activeColumns.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={1} className="h-32 text-center text-muted-foreground">
                    Nenhuma coluna selecionada para exibição.
                  </TableCell>
                </TableRow>
              ) : filteredData.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={activeColumns.length}
                    className="h-32 text-center text-muted-foreground"
                  >
                    Nenhuma particularidade encontrada.
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
