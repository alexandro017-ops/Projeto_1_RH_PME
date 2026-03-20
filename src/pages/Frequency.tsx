import { useState, useMemo } from 'react'
import { Upload, Search, Edit, Trash2, FileText, Download, PieChart, Pen } from 'lucide-react'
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
import { FrequencySummaryModal } from './frequency/FrequencySummaryModal'
import { FrequencyEditEmployeeModal } from './frequency/FrequencyEditEmployeeModal'
import { useToast } from '@/hooks/use-toast'

const COLUMNS = [
  { key: 'matricula', label: 'Matrícula' },
  { key: 'nome', label: 'Nome' },
  { key: 'departamento', label: 'Nº do Departamento' },
  { key: 'departmentName', label: 'Nome do Departamento' },
  { key: 'dataAdmissao', label: 'Admissão' },
  { key: 'periodoPonto', label: 'Período de Ponto' },
]

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false)
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [editingEmployee, setEditingEmployee] = useState<any | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const { toast } = useToast()

  const records = useHrStore((state) => state.frequencyRecords)
  const deleteFrequencyRecords = useHrStore((state) => state.deleteFrequencyRecords)

  const groupedRecords = useMemo(() => {
    const groups = new Map<string, any>()
    records.forEach((r) => {
      const matricula = r.matricula || `sem-matricula-${r.id}`
      if (!groups.has(matricula)) {
        groups.set(matricula, {
          id: matricula,
          matricula: r.matricula,
          nome: r.nome || r.employeeName,
          departamento: r.departamento || r.departmentNumber,
          departmentName: r.departmentName || '',
          dataAdmissao: r.dataAdmissao,
          periodoPonto: r.periodoPonto || '',
          _rawIds: [r.id],
        })
      } else {
        const existing = groups.get(matricula)
        existing._rawIds.push(r.id)
      }
    })
    return Array.from(groups.values())
  }, [records])

  const filteredGroups = useMemo(() => {
    return groupedRecords.filter(
      (g) =>
        (g.nome || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (g.matricula || '').includes(searchTerm) ||
        (g.departmentName || '').toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [groupedRecords, searchTerm])

  const selectedRawIds = useMemo(() => {
    return filteredGroups.filter((g) => selectedIds.has(g.id)).flatMap((g) => g._rawIds)
  }, [filteredGroups, selectedIds])

  const allSelected = filteredGroups.length > 0 && selectedIds.size === filteredGroups.length
  const isIndeterminate = selectedIds.size > 0 && selectedIds.size < filteredGroups.length

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(new Set(filteredGroups.map((g) => g.id)))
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
    deleteFrequencyRecords(selectedRawIds)
    toast({
      title: 'Registros excluídos',
      description: `Os registros dos colaboradores selecionados foram removidos.`,
    })
    setSelectedIds(new Set())
  }

  const handleExportPDF = () => {
    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    const html = `
      <html>
        <head>
          <title>Relatório de Frequência</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 40px; color: #1e293b; background: #f8fafc; }
            .container { max-width: 1200px; margin: 0 auto; background: white; padding: 40px; border-radius: 12px; box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1); }
            .header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 40px; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; }
            h1 { color: #0f172a; margin: 0; font-size: 28px; font-weight: 700; letter-spacing: -0.5px; }
            .meta { text-align: right; color: #64748b; font-size: 14px; }
            table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 20px; font-size: 14px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 16px; text-align: left; }
            th { background-color: #f8fafc; font-weight: 600; color: #475569; text-transform: uppercase; font-size: 12px; letter-spacing: 0.5px; border-top: 1px solid #e2e8f0; }
            th:first-child { border-top-left-radius: 8px; border-left: 1px solid #e2e8f0; }
            th:last-child { border-top-right-radius: 8px; border-right: 1px solid #e2e8f0; }
            td:first-child { border-left: 1px solid #e2e8f0; }
            td:last-child { border-right: 1px solid #e2e8f0; }
            tr:last-child td:first-child { border-bottom-left-radius: 8px; }
            tr:last-child td:last-child { border-bottom-right-radius: 8px; }
            tr:nth-child(even) td { background-color: #f8fafc; }
            .footer { margin-top: 60px; text-align: center; font-size: 12px; color: #94a3b8; padding-top: 20px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Espelho de Ponto - Resumo Administrativo</h1>
              <div class="meta">
                Gerado em:<br><b>${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</b>
              </div>
            </div>
            <table>
              <thead>
                <tr>
                  ${COLUMNS.map((c) => `<th>${c.label}</th>`).join('')}
                </tr>
              </thead>
              <tbody>
                ${filteredGroups
                  .map(
                    (r) => `
                  <tr>
                    ${COLUMNS.map((c) => `<td>${r[c.key] || '-'}</td>`).join('')}
                  </tr>
                `,
                  )
                  .join('')}
              </tbody>
            </table>
            <div class="footer">
              Este é um documento gerado automaticamente pelo Portal RH PME.
            </div>
          </div>
          <script>
            window.onload = () => { 
              setTimeout(() => {
                window.print();
                window.close();
              }, 250);
            }
          </script>
        </body>
      </html>
    `
    printWindow.document.write(html)
    printWindow.document.close()
  }

  const handleExportExcel = () => {
    const ALL_KEYS = [
      'matricula',
      'nome',
      'cpf',
      'cargo',
      'departamento',
      'departmentName',
      'dataAdmissao',
      'periodoPonto',
      'dia',
      'entrada1',
      'saida1',
      'entrada2',
      'saida2',
      'horasPrevistas',
      'horasTrabalhadas',
      'horasTrabalhadasDias',
      'motivos',
      'escala',
    ]
    const header = ALL_KEYS.map((k) => `"${k.toUpperCase()}"`).join(';')

    const recordsToExport = filteredGroups.flatMap((g) =>
      records.filter((r) => g._rawIds.includes(r.id)),
    )

    const rows = recordsToExport.map((r) =>
      ALL_KEYS.map((k) => `"${(r as any)[k] || ''}"`).join(';'),
    )
    const csvContent = [header, ...rows].join('\n')

    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `espelho_ponto_completo_${new Date().getTime()}.csv`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Exportação Excel Concluída',
      description: 'O arquivo detalhado foi gerado com sucesso e está pronto para uso.',
    })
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
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <Button
            variant="secondary"
            onClick={() => setIsSummaryModalOpen(true)}
            className="flex-1 md:flex-none"
          >
            <PieChart className="mr-2 h-4 w-4" />
            Resumo Adm. Pessoal
          </Button>
          <Button
            variant="outline"
            onClick={() => setIsImportModalOpen(true)}
            className="flex-1 md:flex-none border-primary/20 hover:bg-primary/5"
          >
            <Upload className="mr-2 h-4 w-4" />
            Importar Planilha
          </Button>
        </div>
      </div>

      <FrequencyImportModal open={isImportModalOpen} onOpenChange={setIsImportModalOpen} />
      <FrequencySummaryModal open={isSummaryModalOpen} onOpenChange={setIsSummaryModalOpen} />
      <FrequencyEditEmployeeModal
        open={!!editingEmployee}
        onOpenChange={(open) => !open && setEditingEmployee(null)}
        employeeData={editingEmployee}
      />

      <FrequencyBulkEditModal
        open={isBulkEditModalOpen}
        onOpenChange={setIsBulkEditModalOpen}
        selectedIds={selectedRawIds}
        onClearSelection={() => setSelectedIds(new Set())}
      />

      <Card>
        <CardHeader className="pb-3">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle>Dados de Frequência</CardTitle>
              <CardDescription>
                {groupedRecords.length} colaboradores processados.{' '}
                {selectedIds.size > 0 && (
                  <span className="font-semibold text-primary">
                    {selectedIds.size} selecionado(s).
                  </span>
                )}
              </CardDescription>
            </div>
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={handleExportExcel}>
                  <FileText className="mr-2 h-4 w-4 text-green-600" />
                  Excel
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportPDF}>
                  <Download className="mr-2 h-4 w-4 text-red-500" />
                  PDF
                </Button>
              </div>

              <div className="h-6 w-px bg-border mx-1 hidden md:block"></div>

              <div className="flex gap-2">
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
                        Esta ação removerá permanentemente os registros de {selectedIds.size}{' '}
                        colaborador(es). Essa operação não pode ser desfeita.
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

              <div className="relative w-full md:w-64 mt-2 md:mt-0">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar colaborador..."
                  className="pl-8 h-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {groupedRecords.length === 0 ? (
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
                      <TableHead className="w-[80px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredGroups.map((g) => (
                      <TableRow
                        key={g.id}
                        className="group hover:bg-muted/50"
                        data-state={selectedIds.has(g.id) ? 'selected' : undefined}
                      >
                        <TableCell className="sticky left-0 z-10 bg-background group-hover:bg-muted/50 data-[state=selected]:bg-muted shadow-[1px_0_0_0_theme(colors.border)] transition-colors">
                          <Checkbox
                            checked={selectedIds.has(g.id)}
                            onCheckedChange={(checked) => handleSelectRow(g.id, !!checked)}
                            aria-label={`Selecionar colaborador ${g.nome}`}
                          />
                        </TableCell>
                        {COLUMNS.map((col) => {
                          const val = g[col.key]
                          return (
                            <TableCell
                              key={col.key}
                              className="whitespace-nowrap px-4 py-3 text-sm"
                            >
                              {val ? String(val) : '-'}
                            </TableCell>
                          )
                        })}
                        <TableCell className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setEditingEmployee(g)}
                            className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                            title="Editar informações"
                          >
                            <Pen className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {filteredGroups.length === 0 && (
                      <TableRow>
                        <TableCell
                          colSpan={COLUMNS.length + 2}
                          className="h-24 text-center text-muted-foreground"
                        >
                          Nenhum colaborador encontrado para esta busca.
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
