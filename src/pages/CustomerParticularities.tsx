import { useState, useMemo } from 'react'
import { AlertCircle, Search, Settings2, Edit3 } from 'lucide-react'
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
import { cn } from '@/lib/utils'
import { CustomerRuleModal } from './customer-particularities/CustomerRuleModal'
import { CustomerRule } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export const COLUMNS = [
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
  'REGRA FRETADO',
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

const initialData: CustomerRule[] = [
  {
    'Nº DEPARTAMENTO': '429',
    NOME: 'AET BRASIL SERVICOS MARITIMOS LTDA',
    'HORAS EXTRAS': '80%',
    'REGRA HORAS EXTRAS': 'SIM',
    'ADICIONAL NOTURNO': '40%',
    'RELATÓRIO DE CATRACA': 'SIM',
    'DESC VR - %': '13,8%',
    'DESC VT - %': '6%',
    'REGRA FRETADO': 'Percentual',
    'FRETADO - %': '2%',
    PERICULOSIDADE: 'SIM',
    INSALUBRIDADE: 'NÃO',
    'PLANO DE SAÚDE - TITULAR': 'NÃO',
    'PLANO DE SAÚDE - DEPENDENTE': 'SIM',
  },
  {
    'Nº DEPARTAMENTO': '22401001',
    NOME: 'ALEA VIVO',
    'HORAS EXTRAS': '60%',
    'REGRA HORAS EXTRAS': 'NÃO',
    'ADICIONAL NOTURNO': '35%',
    'RELATÓRIO DE CATRACA': 'SIM',
    'DESC VT - VALOR': 'SIM',
    'REGRA FRETADO': 'Nenhum',
    PERICULOSIDADE: 'SIM',
    INSALUBRIDADE: 'NÃO',
    'PLANO DE SAÚDE - TITULAR': 'SIM',
    'DEVOLUÇÃO - VR': 'SIM',
  },
]

function validateCell(column: string, value: string) {
  const v = value?.trim() || ''
  if (['Nº DEPARTAMENTO', 'NOME', 'REGRA HORAS EXTRAS'].includes(column) && !v)
    return { isValid: false, message: 'Campo obrigatório' }
  return { isValid: true }
}

export default function CustomerParticularities() {
  const { toast } = useToast()
  const [data, setData] = useState<CustomerRule[]>(initialData)
  const [searchTerm, setSearchTerm] = useState('')
  const [visibleColumns, setVisibleColumns] = useState<Record<string, boolean>>(
    COLUMNS.reduce((acc, col) => ({ ...acc, [col]: true }), {}),
  )
  const [editRow, setEditRow] = useState<CustomerRule | null>(null)

  const activeColumns = useMemo(
    () => COLUMNS.filter((col) => visibleColumns[col]),
    [visibleColumns],
  )
  const filteredData = useMemo(
    () =>
      data.filter((row) => (row['NOME'] || '').toLowerCase().includes(searchTerm.toLowerCase())),
    [data, searchTerm],
  )

  const handleSaveRow = (updated: CustomerRule) => {
    setData((prev) =>
      prev.map((r) => (r['Nº DEPARTAMENTO'] === updated['Nº DEPARTAMENTO'] ? updated : r)),
    )
    setEditRow(null)
    toast({ title: 'Sucesso', description: 'Regras da empresa atualizadas.' })
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Particularidade de Clientes</h1>
          <p className="text-muted-foreground">
            Gerencie matriz de regras por departamento. Clique em uma linha para editar as opções
            (Dropdown).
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
        </div>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por cliente/departamento..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative min-w-full">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
              <TableRow>
                <TableHead className="w-10 px-4"></TableHead>
                {activeColumns.map((col) => (
                  <TableHead
                    key={col}
                    className="whitespace-nowrap text-[10px] font-bold uppercase px-4 py-3 border-r border-border/50 h-auto"
                  >
                    {col}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((row, index) => (
                <TableRow
                  key={index}
                  className="hover:bg-muted/30 cursor-pointer group"
                  onClick={() => setEditRow(row)}
                >
                  <TableCell className="px-4 py-2 border-r border-border/50">
                    <Edit3 className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </TableCell>
                  {activeColumns.map((col) => {
                    const value = row[col] || ''
                    const { isValid, message } = validateCell(col, value)
                    return (
                      <TableCell
                        key={col}
                        className={cn(
                          'whitespace-nowrap text-xs px-4 py-2.5 border-r border-border/50',
                          !isValid && 'bg-destructive/10',
                        )}
                      >
                        <div className="flex items-center gap-2 justify-between">
                          <span
                            className={cn('flex-1', !isValid && 'text-destructive font-semibold')}
                          >
                            {value === 'SIM' ? (
                              <Badge className="bg-emerald-500 hover:bg-emerald-600 rounded-md">
                                SIM
                              </Badge>
                            ) : value === 'NÃO' ? (
                              <Badge variant="secondary" className="rounded-md">
                                NÃO
                              </Badge>
                            ) : (
                              value || <span className="text-muted-foreground/30">-</span>
                            )}
                          </span>
                          {!isValid && (
                            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
                          )}
                        </div>
                      </TableCell>
                    )
                  })}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
      <CustomerRuleModal
        open={!!editRow}
        onOpenChange={(o) => !o && setEditRow(null)}
        row={editRow}
        columns={COLUMNS}
        onSave={handleSaveRow}
      />
    </div>
  )
}
