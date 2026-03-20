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
import { Badge } from '@/components/ui/badge'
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

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false)
  const [viewingEmployee, setViewingEmployee] = useState<any | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())

  const itemsPerPage = 50

  const { toast } = useToast()
  const records = useHrStore((state) => state.frequencyRecords)
  const deleteFrequencyRecords = useHrStore((state) => state.deleteFrequencyRecords)

  // Reset pagination when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const filteredRecords = useMemo(() => {
    return records.filter(
      (r) =>
        (r.nome || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.matricula || '').includes(searchTerm) ||
        (r.departmentName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (r.dia || '').includes(searchTerm) ||
        (r.localizacao || '').toLowerCase().includes(searchTerm.toLowerCase()),
    )
  }, [records, searchTerm])

  const totalPages = Math.ceil(filteredRecords.length / itemsPerPage)

  const paginatedRecords = useMemo(() => {
    return filteredRecords.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage)
  }, [filteredRecords, currentPage])

  const allSelectedOnPage =
    paginatedRecords.length > 0 && paginatedRecords.every((r) => selectedIds.has(r.id))
  const someSelectedOnPage =
    paginatedRecords.some((r) => selectedIds.has(r.id)) && !allSelectedOnPage

  const handleSelectAll = (checked: boolean) => {
    const next = new Set(selectedIds)
    if (checked) {
      paginatedRecords.forEach((r) => next.add(r.id))
    } else {
      paginatedRecords.forEach((r) => next.delete(r.id))
    }
    setSelectedIds(next)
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
      description: `${selectedIds.size} registros foram removidos.`,
    })
    setSelectedIds(new Set())
  }

  const handleExportPDF = () => {
    const recordsToExport =
      selectedIds.size > 0 ? filteredRecords.filter((r) => selectedIds.has(r.id)) : filteredRecords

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

    const grouped = new Map<string, typeof recordsToExport>()
    recordsToExport.forEach((r) => {
      if (!grouped.has(r.matricula!)) grouped.set(r.matricula!, [])
      grouped.get(r.matricula!)!.push(r)
    })

    let contentHtml = ''

    grouped.forEach((empRecords, matricula) => {
      empRecords.sort((a, b) => {
        const [d1, m1, y1] = (a.dia || '').split('/')
        const [d2, m2, y2] = (b.dia || '').split('/')
        return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
      })

      const first = empRecords[0]
      let diasTrab = 0
      let faltas = 0
      let abonos = 0

      const rowsHtml = empRecords
        .map((r) => {
          const valDias = parseFloat(r.horasTrabalhadasDias?.replace(',', '.') || '0')
          if (!isNaN(valDias)) diasTrab += valDias
          if (r.motivos?.toLowerCase().includes('abono')) abonos++
          if (r.motivos?.toLowerCase().includes('falta')) faltas++

          return `
            <tr>
              <td>${r.dia || '-'}</td>
              <td>${r.entrada1 || '-'}</td>
              <td>${r.saida1 || '-'}</td>
              <td>${r.entrada2 || '-'}</td>
              <td>${r.saida2 || '-'}</td>
              <td>${r.horasTrabalhadas || '-'}</td>
              <td>${r.motivos || '-'}</td>
            </tr>
          `
        })
        .join('')

      contentHtml += `
        <div class="employee-section">
          <div class="emp-header">
            <h2>${first.nome}</h2>
            <p>Matrícula: ${matricula} | Departamento: ${first.departmentName} | Localização: ${first.localizacao}</p>
          </div>
          <table>
            <thead>
              <tr>
                <th>Data</th>
                <th>Entrada 1</th>
                <th>Saída 1</th>
                <th>Entrada 2</th>
                <th>Saída 2</th>
                <th>Total Horas</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
          </table>
          <div class="summary">
            <div class="summary-box"><b>Horas Trabalhadas (dias):</b> ${diasTrab.toFixed(2)}</div>
            <div class="summary-box"><b>Faltas:</b> ${faltas}</div>
            <div class="summary-box"><b>Abonos:</b> ${abonos}</div>
          </div>
        </div>
      `
    })

    const html = `
      <html>
        <head>
          <title>Relatório Detalhado de Ponto</title>
          <style>
            body { font-family: 'Inter', sans-serif; padding: 20px; color: #1e293b; background: #fff; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; }
            h1 { color: #0f172a; margin: 0; font-size: 24px; }
            .employee-section { margin-bottom: 40px; page-break-inside: avoid; }
            .emp-header { margin-bottom: 15px; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0; }
            .emp-header h2 { margin: 0 0 5px 0; font-size: 18px; color: #334155; }
            .emp-header p { margin: 0; font-size: 14px; color: #64748b; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
            th, td { border: 1px solid #e2e8f0; padding: 8px 12px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: 600; color: #475569; text-transform: uppercase; font-size: 11px; }
            .summary { display: flex; gap: 20px; margin-top: 15px; justify-content: flex-end; }
            .summary-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px 15px; border-radius: 6px; font-size: 13px; }
            @media print {
              body { padding: 0; background: white; }
              .employee-section { page-break-after: always; }
              .employee-section:last-child { page-break-after: auto; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Relatório Detalhado - Espelho de Ponto</h1>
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
      selectedIds.size > 0 ? filteredRecords.filter((r) => selectedIds.has(r.id)) : filteredRecords

    const sortedRecords = [...recordsToExport].sort((a, b) => {
      if (a.matricula !== b.matricula) return (a.matricula || '').localeCompare(b.matricula || '')
      const [d1, m1, y1] = (a.dia || '').split('/')
      const [d2, m2, y2] = (b.dia || '').split('/')
      return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
    })

    const ALL_KEYS = [
      'matricula',
      'nome',
      'departmentName',
      'localizacao',
      'dia',
      'entrada1',
      'saida1',
      'entrada2',
      'saida2',
      'horasTrabalhadas',
      'horasTrabalhadasDias',
      'motivos',
    ]
    const HEADERS = [
      'Matrícula',
      'Nome',
      'Departamento',
      'Localização',
      'Dia',
      'Entrada 1',
      'Saída 1',
      'Entrada 2',
      'Saída 2',
      'Total Horas',
      'Horas Trab. (dias)',
      'Motivos/Status',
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

    sortedRecords.forEach((r) => {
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
    link.download = `espelho_ponto_${new Date().getTime()}.xls`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

    toast({
      title: 'Exportação Concluída',
      description: 'O arquivo Excel foi gerado com sucesso.',
    })
  }

  const adminSummary = useMemo(() => {
    const adminRecords = records.filter(
      (r) => r.departmentName === 'Administração de Pessoal' || r.departamento === '14401001',
    )
    let totalHorasDias = 0
    const uniqueEmployees = new Set()

    adminRecords.forEach((record) => {
      const dias = parseFloat(record.horasTrabalhadasDias?.replace(',', '.') || '0')
      if (!isNaN(dias)) totalHorasDias += dias
      if (record.matricula) uniqueEmployees.add(record.matricula)
    })

    return { totalHorasDias, uniqueEmployeesCount: uniqueEmployees.size }
  }, [records])

  return (
    <div className="container mx-auto py-8 space-y-6 animate-fade-in-up">
      <Tabs defaultValue="registros" className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Espelho de Ponto</h1>
            <p className="text-muted-foreground mt-1">
              Gerencie e realize ações em massa nas importações de frequência.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="registros" className="flex-1 sm:flex-none">
                Registros
              </TabsTrigger>
              <TabsTrigger value="resumo" className="flex-1 sm:flex-none">
                Resumo Adm. Pessoal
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
                  <CardTitle>Dados de Frequência Diária</CardTitle>
                  <CardDescription>
                    {filteredRecords.length} registros encontrados.{' '}
                    {selectedIds.size > 0 && (
                      <span className="font-semibold text-primary">
                        {selectedIds.size} selecionado(s).
                      </span>
                    )}
                  </CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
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

                  <div className="h-6 w-px bg-border mx-1 hidden lg:block"></div>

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
                            Esta ação removerá permanentemente os {selectedIds.size} registros
                            selecionados. Essa operação não pode ser desfeita.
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

                  <div className="relative w-full lg:w-64 mt-2 lg:mt-0">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Buscar colaborador, local ou data..."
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
                    Faça o upload do espelho de ponto para visualizar os registros diários de
                    frequência.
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
                  <div className="rounded-md border overflow-hidden">
                    <div className="overflow-x-auto overflow-y-auto max-h-[600px] relative">
                      <Table className="min-w-max border-collapse">
                        <TableHeader className="bg-muted/50 sticky top-0 z-20">
                          <TableRow>
                            <TableHead className="w-[50px] sticky left-0 z-30 bg-muted/50 shadow-[1px_0_0_0_theme(colors.border)]">
                              <Checkbox
                                checked={
                                  allSelectedOnPage
                                    ? true
                                    : someSelectedOnPage
                                      ? 'indeterminate'
                                      : false
                                }
                                onCheckedChange={handleSelectAll}
                                aria-label="Selecionar todos na página"
                              />
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                              Matrícula
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                              Nome
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                              Localização
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                              Dia
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider">
                              Batidas
                            </TableHead>
                            <TableHead className="whitespace-nowrap px-4 py-3 font-semibold text-xs text-muted-foreground uppercase tracking-wider text-center">
                              Horas Trab. (dias)
                            </TableHead>
                            <TableHead className="w-[120px] sticky right-0 z-30 bg-muted/50 shadow-[-1px_0_0_0_theme(colors.border)] text-center">
                              Ações
                            </TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {paginatedRecords.map((r) => (
                            <TableRow
                              key={r.id}
                              className="group hover:bg-muted/50"
                              data-state={selectedIds.has(r.id) ? 'selected' : undefined}
                            >
                              <TableCell className="sticky left-0 z-10 bg-background group-hover:bg-muted/50 data-[state=selected]:bg-muted shadow-[1px_0_0_0_theme(colors.border)] transition-colors">
                                <Checkbox
                                  checked={selectedIds.has(r.id)}
                                  onCheckedChange={(checked) => handleSelectRow(r.id, !!checked)}
                                  aria-label={`Selecionar registro ${r.id}`}
                                />
                              </TableCell>
                              <TableCell className="font-medium">{r.matricula}</TableCell>
                              <TableCell className="max-w-[200px] truncate text-sm" title={r.nome}>
                                {r.nome}
                              </TableCell>
                              <TableCell className="text-sm">{r.localizacao}</TableCell>
                              <TableCell className="whitespace-nowrap text-sm">{r.dia}</TableCell>
                              <TableCell className="text-muted-foreground whitespace-nowrap text-sm">
                                {r.batidas}
                              </TableCell>
                              <TableCell className="text-center">
                                <Badge
                                  variant={r.horasTrabalhadasDias === '1' ? 'default' : 'secondary'}
                                  className="font-mono text-xs"
                                >
                                  {r.horasTrabalhadasDias}
                                </Badge>
                              </TableCell>
                              <TableCell className="px-4 py-3 text-center sticky right-0 z-10 bg-background group-hover:bg-muted/50 data-[state=selected]:bg-muted shadow-[-1px_0_0_0_theme(colors.border)] transition-colors">
                                <div className="flex items-center justify-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      setViewingEmployee({
                                        matricula: r.matricula,
                                        nome: r.nome,
                                        departmentName: r.departmentName,
                                        periodoPonto: r.periodoPonto,
                                      })
                                    }
                                    className="h-8 w-8 text-muted-foreground hover:text-primary hover:bg-primary/10"
                                    title="Visualizar Espelho de Ponto do Colaborador"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setSelectedIds(new Set([r.id]))
                                      setIsBulkEditModalOpen(true)
                                    }}
                                    className="h-8 w-8 text-muted-foreground hover:text-secondary-foreground hover:bg-secondary"
                                    title="Editar Registro Diário"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {paginatedRecords.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={8}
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
                Totalização de horas trabalhadas em dias para o departamento administrativo.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card className="bg-primary/5 border-primary/20 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
                      <Clock className="h-4 w-4" />
                      Horas Trabalhadas (dias)
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-bold text-primary">
                      {adminSummary.totalHorasDias.toFixed(2)}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Dias de trabalho acumulados no período para o departamento 14401001.
                    </p>
                  </CardContent>
                </Card>

                <Card className="bg-muted/50 border-border/50 shadow-none">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Colaboradores Envolvidos
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-foreground">
                      {adminSummary.uniqueEmployeesCount}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      Profissionais processados para este departamento.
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
        selectedIds={Array.from(selectedIds)}
        onClearSelection={() => setSelectedIds(new Set())}
      />
    </div>
  )
}
