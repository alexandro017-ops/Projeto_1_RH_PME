import { useState, useMemo, useEffect } from 'react'
import { Upload, Search, Edit, Trash2, FileText, Download, Eye, Clock, Users } from 'lucide-react'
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyBulkEditModal } from './frequency/FrequencyBulkEditModal'
import { FrequencyEditEmployeeModal } from './frequency/FrequencyEditEmployeeModal'
import { useToast } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false)
  const [viewingEmployee, setViewingEmployee] = useState<any | null>(null)

  const [selectedMatriculas, setSelectedMatriculas] = useState<Set<string>>(new Set())

  const itemsPerPage = 20

  const { toast } = useToast()
  const records = useHrStore((state) => state.frequencyRecords)
  const deleteFrequencyRecords = useHrStore((state) => state.deleteFrequencyRecords)

  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  // Group records by Employee for the consolidated view
  const groupedEmployees = useMemo(() => {
    const map = new Map<string, any>()
    records.forEach((r) => {
      const matricula = r.matricula || 'N/A'
      if (!map.has(matricula)) {
        map.set(matricula, {
          matricula,
          nome: r.nome || 'Sem Nome',
          dataAdmissao: r.dataAdmissao || '-',
          departmentName: r.departmentName || r.departamento || '-',
          localizacao: r.localizacao || '-',
          horasTrabalhadasDias: r.horasTrabalhadasDias || '',
          periodoPonto: r.periodoPonto || '-',
          recordIds: [],
        })
      }
      map.get(matricula).recordIds.push(r.id)
    })
    return Array.from(map.values()).sort((a, b) => a.nome.localeCompare(b.nome))
  }, [records])

  const filteredEmployees = useMemo(() => {
    return groupedEmployees.filter(
      (e) =>
        e.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.matricula.includes(searchTerm) ||
        e.departmentName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        e.localizacao.toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [groupedEmployees, searchTerm])

  const totalPages = Math.max(1, Math.ceil(filteredEmployees.length / itemsPerPage))

  const paginatedEmployees = useMemo(() => {
    return filteredEmployees.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  }, [filteredEmployees, currentPage])

  const allSelectedOnPage =
    paginatedEmployees.length > 0 &&
    paginatedEmployees.every((e) => selectedMatriculas.has(e.matricula))
  const someSelectedOnPage =
    paginatedEmployees.some((e) => selectedMatriculas.has(e.matricula)) && !allSelectedOnPage

  const handleSelectAll = (checked: boolean) => {
    const next = new Set(selectedMatriculas)
    if (checked) {
      paginatedEmployees.forEach((e) => next.add(e.matricula))
    } else {
      paginatedEmployees.forEach((e) => next.delete(e.matricula))
    }
    setSelectedMatriculas(next)
  }

  const handleSelectRow = (matricula: string, checked: boolean) => {
    const next = new Set(selectedMatriculas)
    if (checked) next.add(matricula)
    else next.delete(matricula)
    setSelectedMatriculas(next)
  }

  const selectedRecordIds = useMemo(() => {
    return groupedEmployees
      .filter((e) => selectedMatriculas.has(e.matricula))
      .flatMap((e) => e.recordIds)
  }, [groupedEmployees, selectedMatriculas])

  const handleDeleteSelected = () => {
    if (selectedRecordIds.length === 0) return
    deleteFrequencyRecords(selectedRecordIds)
    toast({
      title: 'Registros excluídos',
      description: `${selectedRecordIds.length} registros foram removidos de ${selectedMatriculas.size} colaboradores.`,
    })
    setSelectedMatriculas(new Set())
  }

  const handleExportPDF = () => {
    const recordsToExport =
      selectedMatriculas.size > 0
        ? groupedEmployees.filter((e) => selectedMatriculas.has(e.matricula))
        : filteredEmployees

    if (recordsToExport.length === 0) return

    if (recordsToExport.length > 3000) {
      toast({
        title: 'Exportação muito grande',
        description:
          'Por favor, selecione ou filtre uma quantidade menor de registros para exportar em PDF.',
        variant: 'destructive',
      })
      return
    }

    const printWindow = window.open('', '_blank')
    if (!printWindow) return

    let contentHtml = `
      <table>
        <thead>
          <tr>
            <th>Matrícula</th>
            <th>Nome</th>
            <th>Data de Admissão</th>
            <th>Departamento</th>
            <th>Localização</th>
            <th>Horas Trabalhadas (dias)</th>
          </tr>
        </thead>
        <tbody>
    `

    recordsToExport.forEach((emp) => {
      contentHtml += `
        <tr>
          <td>${emp.matricula}</td>
          <td>${emp.nome}</td>
          <td>${emp.dataAdmissao}</td>
          <td>${emp.departmentName}</td>
          <td>${emp.localizacao}</td>
          <td><strong>${emp.horasTrabalhadasDias}</strong></td>
        </tr>
      `
    })

    contentHtml += `
        </tbody>
      </table>
    `

    const html = `
      <html>
        <head>
          <title>Espelho de Ponto - Relatório</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 30px; color: #1e293b; background: #fff; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 15px; }
            h1 { color: #1e3a8a; margin: 0; font-size: 26px; font-weight: 700; }
            .header p { color: #64748b; margin-top: 8px; font-size: 14px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: 700; color: #475569; text-transform: uppercase; font-size: 11px; border-bottom: 2px solid #cbd5e1; }
            td { color: #334155; }
            @media print {
              body { padding: 0; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Relatório de Frequência Consolidado</h1>
            <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
          </div>
          ${contentHtml}
          <script>
            window.onload = () => { setTimeout(() => { window.print(); window.close(); }, 500); }
          </script>
        </body>
      </html>
    `
    printWindow.document.write(html)
    printWindow.document.close()
  }

  const handleExportExcel = () => {
    const recordsToExport =
      selectedMatriculas.size > 0
        ? groupedEmployees.filter((e) => selectedMatriculas.has(e.matricula))
        : filteredEmployees

    const ALL_KEYS = [
      'matricula',
      'nome',
      'dataAdmissao',
      'departmentName',
      'localizacao',
      'horasTrabalhadasDias',
    ]
    const HEADERS = [
      'Matrícula',
      'Nome',
      'Data de Admissão',
      'Departamento',
      'Localização',
      'Horas Trabalhadas (dias)',
    ]

    let xml = `<?xml version="1.0"?>\n<?mso-application progid="Excel.Sheet"?>\n`
    xml += `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n`
    xml += `  <Worksheet ss:Name="Frequencia">\n`
    xml += `    <Table>\n`

    xml += `      <Row>\n`
    HEADERS.forEach((k) => {
      xml += `        <Cell><Data ss:Type="String">${k}</Data></Cell>\n`
    })
    xml += `      </Row>\n`

    recordsToExport.forEach((r) => {
      xml += `      <Row>\n`
      ALL_KEYS.forEach((k) => {
        const val = (r as any)[k] || ''
        const escapedVal = String(val)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
        xml += `        <Cell><Data ss:Type="String">${escapedVal}</Data></Cell>\n`
      })
      xml += `      </Row>\n`
    })

    xml += `    </Table>\n`
    xml += `  </Worksheet>\n`
    xml += `</Workbook>`

    const blob = new Blob([xml], { type: 'application/vnd.ms-excel' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `frequencia_consolidada_${new Date().getTime()}.xls`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Exportação Concluída',
      description: 'O arquivo Excel foi gerado e baixado com sucesso.',
    })
  }

  const adminSummary = useMemo(() => {
    const adminRecords = records.filter(
      (r) => r.departmentName === 'Administração de Pessoal' || r.departamento === '14401001',
    )
    let totalHorasDias = 0
    const uniqueEmployees = new Set()

    adminRecords.forEach((r) => {
      if (r.horasTrabalhadasDias && r.horasTrabalhadasDias !== '-') {
        const valDias = parseFloat(r.horasTrabalhadasDias.replace(',', '.'))
        if (!isNaN(valDias)) {
          totalHorasDias += valDias
        }
      }
      if (r.matricula) uniqueEmployees.add(r.matricula)
    })

    return { totalHorasDias, uniqueEmployeesCount: uniqueEmployees.size }
  }, [records])

  return (
    <div className={cn('container mx-auto py-8 space-y-6 animate-fade-in-up')}>
      <Tabs defaultValue="registros" className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Espelho de Ponto</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie a frequência de forma escalável importando a planilha simplificada.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="registros" className="flex-1 sm:flex-none">
                Registros Consolidados
              </TabsTrigger>
              <TabsTrigger value="resumo" className="flex-1 sm:flex-none">
                Resumo por Depto
              </TabsTrigger>
            </TabsList>
            <Button
              variant="outline"
              onClick={() => setIsImportModalOpen(true)}
              className="w-full sm:w-auto border-primary/20 hover:bg-primary/5"
            >
              <Upload className="mr-2 h-4 w-4" />
              Importar Planilha
            </Button>
          </div>
        </div>

        <TabsContent value="registros" className="space-y-4 mt-0 border-none p-0 outline-none">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
                <div>
                  <CardTitle>Painel Principal de Frequência</CardTitle>
                  <CardDescription>
                    {filteredEmployees.length} colaboradores encontrados.{' '}
                    {selectedMatriculas.size > 0 && (
                      <span className="font-semibold text-primary">
                        {selectedMatriculas.size} selecionado(s).
                      </span>
                    )}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportExcel}
                      disabled={records.length === 0}
                    >
                      <FileText className="mr-2 h-4 w-4 text-green-600" />
                      Excel
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleExportPDF}
                      disabled={records.length === 0}
                    >
                      <Download className="mr-2 h-4 w-4 text-red-500" />
                      PDF
                    </Button>
                  </div>

                  <div className="h-6 w-px bg-border mx-1 hidden lg:block"></div>

                  <div className="flex gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      disabled={selectedMatriculas.size === 0}
                      onClick={() => setIsBulkEditModalOpen(true)}
                    >
                      <Edit className="mr-2 h-4 w-4" />
                      Editar Lote
                    </Button>
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={selectedMatriculas.size === 0}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Excluir
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Excluir registros?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Esta ação removerá permanentemente os espelhos de ponto dos{' '}
                            {selectedMatriculas.size} colaboradores selecionados (
                            {selectedRecordIds.length} registros).
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancelar</AlertDialogCancel>
                          <AlertDialogAction
                            onClick={handleDeleteSelected}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          >
                            Excluir
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>

                  <div className="relative w-full lg:w-64 mt-2 lg:mt-0">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar por nome, local..."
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
                    Faça o upload da planilha simplificada para visualizar a frequência consolidada.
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
                <div className="space-y-4">
                  <div className="rounded-md border overflow-hidden w-full bg-background shadow-sm">
                    <div className="overflow-y-auto max-h-[600px] w-full">
                      <Table className="table-fixed w-full border-collapse">
                        <TableHeader className="bg-muted/30 sticky top-0 z-20">
                          <TableRow className="border-b">
                            <TableHead className="w-[50px] text-center px-2">
                              <Checkbox
                                checked={
                                  allSelectedOnPage
                                    ? true
                                    : someSelectedOnPage
                                      ? 'indeterminate'
                                      : false
                                }
                                onCheckedChange={handleSelectAll}
                                aria-label="Selecionar todos"
                              />
                            </TableHead>
                            <TableHead className="w-[120px] text-xs font-semibold tracking-wider uppercase">
                              Matrícula
                            </TableHead>
                            <TableHead className="w-auto text-xs font-semibold tracking-wider uppercase">
                              Nome
                            </TableHead>
                            <TableHead className="w-[15%] hidden sm:table-cell text-xs font-semibold tracking-wider uppercase">
                              Data de Admissão
                            </TableHead>
                            <TableHead className="w-[15%] hidden md:table-cell text-xs font-semibold tracking-wider uppercase">
                              Departamento
                            </TableHead>
                            <TableHead className="w-[15%] hidden lg:table-cell text-xs font-semibold tracking-wider uppercase">
                              Localização
                            </TableHead>
                            <TableHead className="w-[15%] text-xs font-semibold tracking-wider uppercase">
                              Horas Trabalhadas (dias)
                            </TableHead>
                            <TableHead className="w-[140px] text-center text-xs font-semibold tracking-wider uppercase">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedEmployees.map((e) => (
                            <TableRow
                              key={e.matricula}
                              className="group hover:bg-muted/40 transition-colors"
                              data-state={
                                selectedMatriculas.has(e.matricula) ? 'selected' : undefined
                              }
                            >
                              <TableCell className="text-center px-2">
                                <Checkbox
                                  checked={selectedMatriculas.has(e.matricula)}
                                  onCheckedChange={(checked) =>
                                    handleSelectRow(e.matricula, !!checked)
                                  }
                                  aria-label={`Selecionar colaborador ${e.nome}`}
                                />
                              </TableCell>
                              <TableCell className="font-mono text-slate-700">
                                {e.matricula}
                              </TableCell>
                              <TableCell className="truncate font-medium pr-4" title={e.nome}>
                                {e.nome}
                              </TableCell>
                              <TableCell className="hidden sm:table-cell text-sm text-slate-500">
                                {e.dataAdmissao}
                              </TableCell>
                              <TableCell
                                className="hidden md:table-cell truncate text-sm text-slate-500 pr-4"
                                title={e.departmentName}
                              >
                                {e.departmentName}
                              </TableCell>
                              <TableCell
                                className="hidden lg:table-cell truncate text-sm text-slate-500 pr-4"
                                title={e.localizacao}
                              >
                                {e.localizacao}
                              </TableCell>
                              <TableCell className="text-slate-700 font-semibold">
                                {e.horasTrabalhadasDias}
                              </TableCell>
                              <TableCell className="text-center px-2">
                                <div className="flex items-center justify-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() =>
                                      setViewingEmployee({
                                        matricula: e.matricula,
                                        nome: e.nome,
                                        departmentName: e.departmentName,
                                        periodoPonto: e.periodoPonto,
                                      })
                                    }
                                    className="h-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    title="Visualizar / Editar"
                                  >
                                    <Eye className="h-4 w-4 mr-1.5" />
                                    Visualizar / Editar
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {paginatedEmployees.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={8}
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

                  {totalPages > 1 && (
                    <div className="flex justify-center pt-2">
                      <Pagination>
                        <PaginationContent>
                          <PaginationItem>
                            <PaginationPrevious
                              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                              className={
                                currentPage === 1
                                  ? 'pointer-events-none opacity-50'
                                  : 'cursor-pointer'
                              }
                            />
                          </PaginationItem>
                          <PaginationItem>
                            <span className="text-sm text-muted-foreground px-4">
                              Página {currentPage} de {totalPages}
                            </span>
                          </PaginationItem>
                          <PaginationItem>
                            <PaginationNext
                              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                              className={
                                currentPage === totalPages
                                  ? 'pointer-events-none opacity-50'
                                  : 'cursor-pointer'
                              }
                            />
                          </PaginationItem>
                        </PaginationContent>
                      </Pagination>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent
          value="resumo"
          className="mt-0 border-none p-0 outline-none animate-in fade-in slide-in-from-bottom-2 duration-300"
        >
          <Card>
            <CardHeader>
              <CardTitle>Resumo - Administração de Pessoal</CardTitle>
              <CardDescription>
                Métricas agregadas baseadas nos registros importados para o departamento.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-primary/5 border-primary/20 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Horas Trabalhadas Totais (dias)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-primary">
                      {adminSummary.totalHorasDias.toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Soma das horas trabalhadas informadas na planilha.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-muted/50 border-border/50 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Colaboradores Processados
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-foreground">
                      {adminSummary.uniqueEmployeesCount}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Quantidade de colaboradores únicos avaliados neste filtro.
                    </p>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <FrequencyImportModal open={isImportModalOpen} onOpenChange={setIsImportModalOpen} />
      <FrequencyEditEmployeeModal
        open={!!viewingEmployee}
        onOpenChange={(open) => !open && setViewingEmployee(null)}
        employeeData={viewingEmployee}
      />
      <FrequencyBulkEditModal
        open={isBulkEditModalOpen}
        onOpenChange={setIsBulkEditModalOpen}
        selectedIds={selectedRecordIds}
        onClearSelection={() => setSelectedMatriculas(new Set())}
      />
    </div>
  )
}
