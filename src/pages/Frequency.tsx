import { useState } from 'react'
import {
  CalendarOff,
  PlusCircle,
  UploadCloud,
  Search,
  Edit2,
  Trash2,
  List,
  Download,
} from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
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
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { FrequencyFormModal } from './frequency/FrequencyFormModal'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyAuditModal } from './frequency/FrequencyAuditModal'
import { FrequencyRecord } from '@/lib/types'

export default function Frequency() {
  const { frequencies, employees, deleteFrequency, deleteFrequencies } = useHrStore()
  const { toast } = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editFreq, setEditFreq] = useState<FrequencyRecord | null>(null)
  const [viewDatesFreq, setViewDatesFreq] = useState<FrequencyRecord | null>(null)
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  const getEmployee = (id: string) => employees.find((e) => e.id === id)

  const filtered = frequencies.filter((f) => {
    const emp = getEmployee(f.employeeId)
    const name = emp?.name || 'Desconhecido'
    const matricula = f.matricula || emp?.matricula || ''
    const term = searchTerm.toLowerCase()
    return (
      name.toLowerCase().includes(term) ||
      matricula.toLowerCase().includes(term) ||
      f.reason.toLowerCase().includes(term)
    )
  })

  const handleEdit = (freq: FrequencyRecord) => {
    setEditFreq(freq)
    setFormOpen(true)
  }

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro de frequência?')) {
      deleteFrequency(id)
      toast({
        title: 'Frequência excluída',
        description: 'O registro foi removido com sucesso.',
      })
      setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id))
    }
  }

  const handleBulkDelete = () => {
    deleteFrequencies(selectedIds)
    toast({
      title: 'Exclusão em lote concluída',
      description: `${selectedIds.length} registros foram removidos com sucesso.`,
    })
    setSelectedIds([])
  }

  const handleOpenForm = () => {
    setEditFreq(null)
    setFormOpen(true)
  }

  const handleExportCSV = () => {
    const headers = [
      'Matrícula',
      'Colaborador',
      'Nº Departamento',
      'Departamento',
      'Período Início',
      'Período Fim',
      'Motivo',
      'Dias Trabalhados',
      'Faltas',
      'Atestados',
      'Abonos',
      'Status',
    ]

    const csvData = filtered.map((f) => {
      const emp = getEmployee(f.employeeId)
      const matricula = f.matricula || emp?.matricula || '-'
      const deptCode = f.departmentCode || emp?.deptCode || '-'
      const deptName = f.departmentName || emp?.department || '-'
      const name = emp?.name || 'Desconhecido'

      return [
        matricula,
        name,
        deptCode,
        deptName,
        new Date(f.startDate).toLocaleDateString('pt-BR'),
        new Date(f.endDate).toLocaleDateString('pt-BR'),
        f.reason,
        f.daysWorked,
        f.absenceDates?.length || 0,
        f.medicalCertificateDates?.length || 0,
        f.abonoDates?.length || 0,
        f.status,
      ]
        .map((val) => `"${val}"`)
        .join(',')
    })

    const csvContent = [headers.join(','), ...csvData].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.setAttribute('href', url)
    link.setAttribute('download', `frequencias_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const currentFilteredIds = filtered.map((f) => f.id)
  const allSelected =
    currentFilteredIds.length > 0 && currentFilteredIds.every((id) => selectedIds.includes(id))

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(Array.from(new Set([...selectedIds, ...currentFilteredIds])))
    } else {
      setSelectedIds(selectedIds.filter((id) => !currentFilteredIds.includes(id)))
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds([...selectedIds, id])
    } else {
      setSelectedIds(selectedIds.filter((sId) => sId !== id))
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lançamento de Frequência</h1>
          <p className="text-muted-foreground">
            Registre faltas, atestados, férias e importe espelhos de ponto.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {selectedIds.length > 0 && (
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive" className="animate-in fade-in zoom-in duration-200">
                  <Trash2 className="mr-2 h-4 w-4" /> Excluir Selecionados ({selectedIds.length})
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Confirmar Exclusão</AlertDialogTitle>
                  <AlertDialogDescription>
                    Tem certeza que deseja excluir os {selectedIds.length} registros selecionados?
                    Esta ação não pode ser desfeita.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleBulkDelete}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    Excluir
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          )}
          <Button variant="outline" onClick={handleExportCSV} title="Exportar Relatório CSV">
            <Download className="mr-2 h-4 w-4" /> Exportar
          </Button>
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Ponto
          </Button>
          <Button onClick={handleOpenForm}>
            <PlusCircle className="mr-2 h-4 w-4" /> Novo Lançamento
          </Button>
        </div>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador, matrícula ou motivo..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative min-w-full">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-12 text-center pl-4">
                  <Checkbox
                    checked={allSelected}
                    onCheckedChange={(checked) => handleSelectAll(checked === true)}
                    aria-label="Selecionar todos"
                  />
                </TableHead>
                <TableHead>Colaborador</TableHead>
                <TableHead>Matrícula</TableHead>
                <TableHead>Nº Departamento</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead className="text-center">Dias Trabalhados</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right pr-6">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((freq) => {
                const emp = getEmployee(freq.employeeId)
                return (
                  <TableRow
                    key={freq.id}
                    className={`hover:bg-muted/30 transition-colors ${
                      selectedIds.includes(freq.id) ? 'bg-primary/5' : ''
                    }`}
                  >
                    <TableCell className="text-center pl-4">
                      <Checkbox
                        checked={selectedIds.includes(freq.id)}
                        onCheckedChange={(checked) => handleSelectOne(freq.id, checked === true)}
                        aria-label={`Selecionar registro`}
                      />
                    </TableCell>
                    <TableCell className="font-medium">{emp?.name || 'Desconhecido'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {freq.matricula || emp?.matricula || '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {freq.departmentCode || emp?.deptCode || '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {freq.departmentName || emp?.department || '-'}
                    </TableCell>
                    <TableCell>
                      {new Date(freq.startDate).toLocaleDateString('pt-BR')} -{' '}
                      {new Date(freq.endDate).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[200px] truncate" title={freq.reason}>
                        {freq.reason}
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-semibold">{freq.daysWorked}</TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          freq.status === 'Aprovado'
                            ? 'border-emerald-500 text-emerald-600'
                            : freq.status === 'Rejeitado'
                              ? 'border-destructive text-destructive'
                              : 'border-amber-500 text-amber-600'
                        }
                      >
                        {freq.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right pr-4">
                      <div className="flex justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                          onClick={() => setViewDatesFreq(freq)}
                          title="Auditoria de Frequência"
                        >
                          <List className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(freq)}
                          title="Editar"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(freq.id)}
                          title="Excluir"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={10}
                    className="h-32 text-center text-muted-foreground flex flex-col items-center justify-center w-full absolute inset-x-0"
                  >
                    <CalendarOff className="h-8 w-8 mb-2 opacity-20" />
                    Nenhuma frequência encontrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FrequencyFormModal
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o)
          if (!o) setEditFreq(null)
        }}
        initialData={editFreq}
      />
      <FrequencyImportModal open={importOpen} onOpenChange={setImportOpen} />

      <FrequencyAuditModal
        open={!!viewDatesFreq}
        onOpenChange={(o) => !o && setViewDatesFreq(null)}
        record={viewDatesFreq}
        employeeName={
          viewDatesFreq ? getEmployee(viewDatesFreq.employeeId)?.name || 'Colaborador' : ''
        }
      />
    </div>
  )
}
