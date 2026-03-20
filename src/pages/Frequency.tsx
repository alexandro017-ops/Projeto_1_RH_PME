import { useState, useMemo } from 'react'
import { Upload, Search, Edit, Trash2 } from 'lucide-react'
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
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyBulkEditModal } from './frequency/FrequencyBulkEditModal'
import { useToast } from '@/hooks/use-toast'
import { FrequencyRecord } from '@/lib/types'

const COLUMNS: { key: keyof FrequencyRecord; label: string }[] = [
  { key: 'matricula', label: 'Matrícula' },
  { key: 'nome', label: 'Nome' },
  { key: 'cpf', label: 'CPF' },
  { key: 'cargo', label: 'Cargo' },
  { key: 'centroDeCusto', label: 'Centro de Custo' },
  { key: 'codigoInterno', label: 'Código Interno' },
  { key: 'codigoCentroCusto', label: 'Código de Centro de Custo' },
  { key: 'dataAdmissao', label: 'Data de Admissão' },
  { key: 'dataDemissao', label: 'Data de Demissão' },
  { key: 'dataNascimento', label: 'Data de Nascimento' },
  { key: 'departamento', label: 'Departamento' },
  { key: 'filial', label: 'Filial' },
  { key: 'localizacao', label: 'Localização' },
  { key: 'pis', label: 'Pis' },
  { key: 'regimeTrabalho', label: 'Regime de trabalho' },
  { key: 'atraso', label: 'ATRASO' },
  { key: 'afastamentos', label: 'Afastamentos' },
  { key: 'afastamentosDias', label: 'Afastamentos (dias)' },
  { key: 'batidas', label: 'Batidas' },
  { key: 'dia', label: 'Dia' },
  { key: 'entrada1', label: 'Entrada 1' },
  { key: 'entrada2', label: 'Entrada 2' },
  { key: 'entrada3', label: 'Entrada 3' },
  { key: 'entrada4', label: 'Entrada 4' },
  { key: 'escala', label: 'Escala' },
  { key: 'expediente', label: 'Expediente' },
  { key: 'horasExtras', label: 'Horas Extras' },
  { key: 'horasPrevistas', label: 'Horas Previstas' },
  { key: 'horasTrabalhadas', label: 'Horas Trabalhadas' },
  { key: 'horasTrabalhadasDias', label: 'Horas Trabalhadas (dias)' },
  { key: 'motivos', label: 'Motivo(s)' },
  { key: 'saida1', label: 'Saída 1' },
  { key: 'saida2', label: 'Saída 2' },
  { key: 'saida3', label: 'Saída 3' },
  { key: 'saida4', label: 'Saída 4' },
]

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const { toast } = useToast()

  const records = useHrStore((state) => state.frequencyRecords)
  const deleteFrequencyRecords = useHrStore((state) => state.deleteFrequencyRecords)

  const filteredRecords = useMemo(() => {
    return records.filter(
      (record) =>
        (record.nome || record.employeeName || '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        (record.matricula || '').includes(searchTerm) ||
        (record.dia || '').includes(searchTerm) ||
        (record.departamento || record.departmentNumber || '').includes(searchTerm),
    )
  }, [records, searchTerm])

  const allSelected = filteredRecords.length > 0 && selectedIds.size === filteredRecords.length
  const isIndeterminate = selectedIds.size > 0 && selectedIds.size < filteredRecords.length

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredRecords.map((r) => r.id)))
    } else {
      setSelectedIds(new Set())
    }
  }

  const handleSelectRow = (id: string, checked: boolean) => {
    const next = new Set(selectedIds)
    if (checked) next.add(id)
    else next.delete(id)
    setSelectedIds(next)
  }

  const handleDeleteSelected = () => {
    deleteFrequencyRecords(Array.from(selectedIds))
    toast({
      title: 'Registros excluídos',
      description: `${selectedIds.size} registros foram removidos com sucesso.`,
    })
    setSelectedIds(new Set())
  }

  return (
    <div className="container mx-auto py-8 space-y-6 animate-fade-in-up">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Espelho de Ponto</h1>
          <p className="text-muted-foreground mt-1">
            Gerencie e realize ações em massa nas importações de frequência.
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
        </div>
      </div>

      <FrequencyImportModal open={isImportModalOpen} onOpenChange={setIsImportModalOpen} />

      <FrequencyBulkEditModal
        open={isBulkEditModalOpen}
        onOpenChange={setIsBulkEditModalOpen}
        selectedIds={Array.from(selectedIds)}
        onClearSelection={() => setSelectedIds(new Set())}
      />

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Dados de Frequência</CardTitle>
              <CardDescription>
                {records.length} registros no total.{' '}
                {selectedIds.size > 0 && (
                  <span className="font-semibold text-primary">
                    {selectedIds.size} selecionado(s).
                  </span>
                )}
              </CardDescription>
            </div>
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              <div className="flex gap-2 mr-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={selectedIds.size === 0}
                  onClick={() => setIsBulkEditModalOpen(true)}
                >
                  <Edit className="mr-2 h-4 w-4" />
                  Edição Coletiva
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button variant="destructive" size="sm" disabled={selectedIds.size === 0}>
                      <Trash2 className="mr-2 h-4 w-4" />
                      Exclusão Coletiva
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Tem certeza que deseja excluir?</AlertDialogTitle>
                      <AlertDialogDescription>
                        Esta ação removerá permanentemente {selectedIds.size} registro(s) do
                        sistema. Essa operação não pode ser desfeita.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancelar</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleDeleteSelected}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Sim, Excluir
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>

              <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar matrícula, nome, dia..."
                  className="pl-8 h-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="text-center py-16 px-4 border-2 border-dashed rounded-lg bg-muted/20">
              <Upload className="mx-auto h-12 w-12 text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium">Nenhum dado importado</h3>
              <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                Faça o upload do espelho de ponto para visualizar os registros de frequência.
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
              <div className="overflow-x-auto overflow-y-auto max-h-[600px] relative">
                <Table className="min-w-max border-collapse">
                  <TableHeader className="bg-muted/50 sticky top-0 z-20">
                    <TableRow>
                      <TableHead className="w-[50px] sticky left-0 z-30 bg-muted/50 shadow-[1px_0_0_0_theme(colors.border)]">
                        <Checkbox
                          checked={allSelected ? true : isIndeterminate ? 'indeterminate' : false}
                          onCheckedChange={handleSelectAll}
                          aria-label="Selecionar todos"
                        />
                      </TableHead>
                      {COLUMNS.map((col) => (
                        <TableHead
                          key={col.key}
                          className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider"
                        >
                          {col.label}
                        </TableHead>
                      ))}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecords.map((record) => (
                      <TableRow
                        key={record.id}
                        className="group hover:bg-muted/50"
                        data-state={selectedIds.has(record.id) ? 'selected' : undefined}
                      >
                        <TableCell className="sticky left-0 z-10 bg-background group-hover:bg-muted/50 data-[state=selected]:bg-muted shadow-[1px_0_0_0_theme(colors.border)] transition-colors">
                          <Checkbox
                            checked={selectedIds.has(record.id)}
                            onCheckedChange={(checked) => handleSelectRow(record.id, !!checked)}
                            aria-label={`Selecionar registro ${record.id}`}
                          />
                        </TableCell>
                        {COLUMNS.map((col) => {
                          const val = record[col.key]
                          return (
                            <TableCell
                              key={col.key}
                              className="whitespace-nowrap px-4 py-3 text-sm"
                            >
                              {val !== undefined && val !== '' ? String(val) : '-'}
                            </TableCell>
                          )
                        })}
                      </TableRow>
                    ))}
                    {filteredRecords.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={COLUMNS.length + 1}
                          className="h-24 text-center text-muted-foreground"
                        >
                          Nenhum registro encontrado para esta busca.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
