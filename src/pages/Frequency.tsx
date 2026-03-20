import { useState, useMemo } from 'react'
import { Upload, Calculator, Search, Filter, AlertCircle } from 'lucide-react'
import { useHrStore } from '@/stores/useHrStore'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { useToast } from '@/hooks/use-toast'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const { toast } = useToast()

  const records = useHrStore((state) => state.frequencyRecords)
  const calculateAllDays = useHrStore((state) => state.calculateAllDays)

  const filteredRecords = useMemo(() => {
    return records.filter(
      (record) =>
        record.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.departmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        record.departmentNumber.includes(searchTerm),
    )
  }, [records, searchTerm])

  const handleGenerateDays = () => {
    if (records.length === 0) {
      toast({
        title: 'Nenhum dado',
        description: 'Importe uma planilha primeiro para calcular os dias.',
        variant: 'destructive',
      })
      return
    }

    // Executes the strict reading logic
    calculateAllDays()

    toast({
      title: 'Dias Calculados',
      description: 'A validação em dupla camada foi aplicada aos dados importados.',
    })
  }

  const hasPendingCalculations = records.some((r) => r.status === 'pending')

  return (
    <div className="container mx-auto py-8 space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Espelho de Ponto</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie a frequência, departamentos e regras de folha de pagamento.
          </p>
        </div>
        <div className="flex gap-3 w-full md:w-auto">
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="flex-1 md:flex-none"
          >
            <Upload className="mr-2 h-4 w-4" />
            Importar Planilha
          </Button>
          <Button
            onClick={handleGenerateDays}
            className="flex-1 md:flex-none"
            disabled={records.length === 0}
          >
            <Calculator className="mr-2 h-4 w-4" />
            Gerar Dias
          </Button>
        </div>
      </div>

      <FrequencyImportModal open={isImportModalOpen} onOpenChange={setIsImportModalOpen} />

      {hasPendingCalculations && records.length > 0 && (
        <Alert className="bg-amber-500/10 text-amber-600 border-amber-500/20">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Cálculo Pendente</AlertTitle>
          <AlertDescription>
            Os dados foram importados. Clique em "Gerar Dias" para aplicar a validação de presenças
            e contar os dias trabalhados.
          </AlertDescription>
        </Alert>
      )}

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Registros Importados</CardTitle>
              <CardDescription>
                {records.length} colaboradores processados em{' '}
                {new Set(records.map((r) => r.departmentNumber)).size} departamentos.
              </CardDescription>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar colaborador ou depto..."
                  className="pl-8"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
              <Button variant="outline" size="icon">
                <Filter className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg bg-muted/20">
              <Calculator className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">Nenhum dado de frequência</h3>
              <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                Faça o upload da planilha do relógio de ponto para processar os departamentos e
                colaboradores.
              </p>
              <Button
                onClick={() => setIsImportModalOpen(true)}
                className="mt-6"
                variant="secondary"
              >
                <Upload className="mr-2 h-4 w-4" />
                Iniciar Importação
              </Button>
            </div>
          ) : (
            <div className="rounded-md border overflow-hidden">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead>Colaborador</TableHead>
                    <TableHead>Departamento</TableHead>
                    <TableHead className="text-center">Dias Trab.</TableHead>
                    <TableHead className="text-center">Faltas</TableHead>
                    <TableHead className="text-center">HE Padrão</TableHead>
                    <TableHead className="text-center">Adic. Noturno</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id} className="group">
                      <TableCell className="font-medium">
                        {record.employeeName}
                        <div className="text-xs text-muted-foreground font-normal">
                          {record.employeeId}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="font-mono text-xs">
                            {record.departmentNumber}
                          </Badge>
                          <span className="text-sm truncate max-w-[150px]">
                            {record.departmentName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center font-medium">
                        {record.status === 'calculated' ? (
                          <span className="text-primary">{record.daysWorked}</span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        {record.status === 'calculated' ? (
                          <span className={record.absences > 0 ? 'text-destructive' : ''}>
                            {record.absences}
                          </span>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="secondary"
                          className="bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 border-blue-500/20"
                        >
                          {record.overtime}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="secondary"
                          className="bg-purple-500/10 text-purple-700 hover:bg-purple-500/20 border-purple-500/20"
                        >
                          {record.nightShift}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {record.status === 'calculated' ? (
                          <Badge className="bg-green-500/10 text-green-700 hover:bg-green-500/20 border-green-500/20">
                            Processado
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-amber-600 border-amber-500/30 bg-amber-500/5"
                          >
                            Pendente
                          </Badge>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredRecords.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                        Nenhum registro encontrado para esta busca.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
