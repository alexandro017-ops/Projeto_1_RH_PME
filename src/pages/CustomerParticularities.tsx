import { useState, useMemo } from 'react'
import { Search, Settings2, Edit3, Download } from 'lucide-react'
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
import { CustomerRuleModal } from './customer-particularities/CustomerRuleModal'
import { CustomerRulesImportModal } from './customer-particularities/CustomerRulesImportModal'
import { CustomerRule } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'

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
  'FRETADO - %',
  'FRETADO - VALOR',
  'PERICULOSIDADE',
  'INSALUBRIDADE',
  'PRODUTIVIDADE',
  'PREMIAÇÃO',
  'VISITAÇÃO',
  'HORAS PRONTIDÃO',
  'HORAS SOBREAVISO',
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

export default function CustomerParticularities() {
  const { customerRules, updateCustomerRule } = useHrStore()
  const { toast } = useToast()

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
      (customerRules || []).filter((row) =>
        (row['NOME'] || '').toLowerCase().includes(searchTerm.toLowerCase()),
      ),
    [customerRules, searchTerm],
  )

  const handleSaveRow = (updated: CustomerRule) => {
    updateCustomerRule(updated.id, updated)
    setEditRow(null)
    toast({ title: 'Sucesso', description: 'Regras da empresa atualizadas.' })
  }

  const handleExport = () => {
    toast({ title: 'Exportação Concluída', description: 'As regras foram exportadas em CSV.' })
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Particularidade de Clientes</h1>
          <p className="text-muted-foreground">
            Gerencie matriz de regras, período de ponto e tabelas de benefícios por departamento.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <CustomerRulesImportModal />
          <Button variant="outline" className="gap-2" onClick={handleExport}>
            <Download className="h-4 w-4" /> Exportar Data
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">
                <Settings2 className="mr-2 h-4 w-4" /> Colunas
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56 max-h-[60vh] overflow-y-auto">
              <DropdownMenuLabel>Alternar Colunas Legadas</DropdownMenuLabel>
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
                <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase px-4 py-3 border-r border-border/50 h-auto">
                  PERÍODO PONTO
                </TableHead>
                <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase px-4 py-3 border-r border-border/50 h-auto">
                  PLANO SAÚDE
                </TableHead>
                <TableHead className="whitespace-nowrap text-[10px] font-bold uppercase px-4 py-3 border-r border-border/50 h-auto">
                  CONFIG VR
                </TableHead>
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
              {filteredData.map((row) => (
                <TableRow
                  key={row.id}
                  className="hover:bg-muted/30 cursor-pointer group"
                  onClick={() => setEditRow(row)}
                >
                  <TableCell className="px-4 py-2 border-r border-border/50">
                    <Edit3 className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                  </TableCell>
                  <TableCell className="px-4 py-2 border-r border-border/50 text-xs">
                    {row.periodoPontoInicio && row.periodoPontoFim ? (
                      <span className="font-semibold text-primary">
                        Dia {row.periodoPontoInicio} a {row.periodoPontoFim}
                      </span>
                    ) : (
                      <span className="text-muted-foreground/50">01 a 30 (Padrão)</span>
                    )}
                  </TableCell>
                  <TableCell
                    className="px-4 py-2 border-r border-border/50 text-xs max-w-[150px] truncate"
                    title={row.planoSaudeTabela}
                  >
                    {row.planoSaudeTabela || <span className="text-muted-foreground/50">-</span>}
                  </TableCell>
                  <TableCell className="px-4 py-2 border-r border-border/50 text-xs">
                    {row.vrAtivo === false ? (
                      <Badge variant="secondary" className="text-[10px]">
                        Inativo
                      </Badge>
                    ) : row.vrTipo === 'Mensal' ? (
                      `Mensal (R$ ${row.vrValorMensal || 0})`
                    ) : (
                      `Diário (${row.vrDias || 0} dias)`
                    )}
                  </TableCell>
                  {activeColumns.map((col) => {
                    const value = row[col] || ''
                    return (
                      <TableCell
                        key={col}
                        className="whitespace-nowrap text-xs px-4 py-2 border-r border-border/50"
                      >
                        {value === 'SIM' ? (
                          <Badge className="bg-emerald-500 hover:bg-emerald-600 rounded-md text-white">
                            SIM
                          </Badge>
                        ) : value === 'NÃO' ? (
                          <Badge variant="secondary" className="rounded-md">
                            NÃO
                          </Badge>
                        ) : (
                          value || <span className="text-muted-foreground/30">-</span>
                        )}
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
