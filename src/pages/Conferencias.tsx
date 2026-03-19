import { useMemo, useState } from 'react'
import { AlertCircle, CheckCircle2, Filter } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import useHrStore from '@/stores/useHrStore'

export default function Conferencias() {
  const { audits, employees } = useHrStore()
  const [filterStatus, setFilterStatus] = useState<string>('all')

  const getEmployeeName = (id: string) => employees.find((e) => e.id === id)?.name || 'Desconhecido'

  const renderTableForType = (type: string) => {
    const data = audits.filter(
      (a) => a.type === type && (filterStatus === 'all' || a.status === filterStatus),
    )

    return (
      <Card className="shadow-sm">
        <CardHeader className="pb-2 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg">Auditoria: {type}</CardTitle>
              <CardDescription>
                Verificação de valores processados vs esperados ({data.length} registros)
              </CardDescription>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filtrar por Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Registros</SelectItem>
                <SelectItem value="Divergente">Apenas Divergentes</SelectItem>
                <SelectItem value="OK">Apenas Validados (OK)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Colaborador</TableHead>
                <TableHead>Competência</TableHead>
                <TableHead className="text-right">Valor Esperado</TableHead>
                <TableHead className="text-right">Processado</TableHead>
                <TableHead className="text-right">Diferença</TableHead>
                <TableHead className="text-center w-[120px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((audit) => {
                const diff = audit.actualValue - audit.expectedValue
                return (
                  <TableRow key={audit.id} className="group">
                    <TableCell className="font-medium">
                      {getEmployeeName(audit.employeeId)}
                    </TableCell>
                    <TableCell>{audit.competence}</TableCell>
                    <TableCell className="text-right">
                      R$ {audit.expectedValue.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {audit.actualValue.toFixed(2)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${diff !== 0 ? 'text-destructive' : 'text-emerald-600'}`}
                    >
                      {diff > 0 ? '+' : ''}
                      {diff.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      {audit.status === 'OK' ? (
                        <Badge
                          variant="outline"
                          className="border-emerald-500 text-emerald-600 gap-1 bg-emerald-50"
                        >
                          <CheckCircle2 className="w-3 h-3" /> OK
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="w-3 h-3" /> Divergente
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Nenhum registro encontrado para este filtro.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Conferências</h1>
          <p className="text-muted-foreground">
            Auditoria detalhada de descontos e benefícios da folha.
          </p>
        </div>
      </div>

      <Tabs defaultValue="vt" className="w-full">
        <TabsList className="grid w-full max-w-2xl grid-cols-4 mb-6">
          <TabsTrigger value="vt">Desconto VT</TabsTrigger>
          <TabsTrigger value="vr">Benefício VR</TabsTrigger>
          <TabsTrigger value="emprestimos">Empréstimos</TabsTrigger>
          <TabsTrigger value="saude">Plano de Saúde</TabsTrigger>
        </TabsList>

        <TabsContent value="vt" className="space-y-4">
          {renderTableForType('VT')}
        </TabsContent>
        <TabsContent value="vr" className="space-y-4">
          {renderTableForType('VR')}
        </TabsContent>
        <TabsContent value="emprestimos" className="space-y-4">
          {renderTableForType('Empréstimos')}
        </TabsContent>
        <TabsContent value="saude" className="space-y-4">
          {renderTableForType('Plano de Saúde')}
        </TabsContent>
      </Tabs>
    </div>
  )
}
