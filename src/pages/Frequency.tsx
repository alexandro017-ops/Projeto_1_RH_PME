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

export default function Frequency() {
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [isBulkEditModalOpen, setIsBulkEditModalOpen] = useState(false)
  const [viewingEmployee, setViewingEmployee] = useState<any | null>(null)

  // Now tracks selected employee 'matricula's instead of individual record IDs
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
          localizacao: r.localizacao || '-',
          departmentName: r.departmentName || r.departamento || '-',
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
        ? records.filter((r) => selectedMatriculas.has(r.matricula || 'N/A'))
        : records.filter((r) =>
            filteredEmployees.some((e) => e.matricula === (r.matricula || 'N/A')),
          )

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
      const mat = r.matricula || 'N/A'
      if (!grouped.has(mat)) grouped.set(mat, [])
      grouped.get(mat)!.push(r)
    })

    let contentHtml = ''

    grouped.forEach((empRecords, matricula) => {
      empRecords.sort((a, b) => {
        const [d1, m1, y1] = (a.dia || '').split('/')
        const [d2, m2, y2] = (b.dia || '').split('/')
        if (!y1 || !y2) return 0
        return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
      })

      const first = empRecords[0]
      let diasTrab = 0
      let faltas = 0
      let abonos = 0

      const rowsHtml = empRecords
        .map((r) => {
          // New strict 3-condition logic applied to exports
          const hasDia = Boolean(r.dia && r.dia !== '-')
          const hasBatidas = Boolean(
            (r.batidas && r.batidas !== '-') || (r.entrada1 && r.entrada1 !== '-'),
          )
          const hasHoras = Boolean(r.horasTrabalhadasDias && r.horasTrabalhadasDias !== '-')

          const isWorked = hasDia && hasBatidas && hasHoras

          if (isWorked) {
            const valDias = parseFloat(r.horasTrabalhadasDias?.replace(',', '.') || '0')
            diasTrab += valDias > 0 ? valDias : 1.0
          }

          const motivo = (r.motivos || '').toLowerCase()
          if (!isWorked && motivo.includes('falta')) faltas++
          if (motivo.includes('abono')) abonos++

          return `
            <tr>
              <td>${r.dia || '-'}</td>
              <td>${r.entrada1 || '-'}</td>
              <td>${r.saida1 || '-'}</td>
              <td>${r.entrada2 || '-'}</td>
              <td>${r.saida2 || '-'}</td>
              <td><strong>${r.horasTrabalhadas || '-'}</strong></td>
              <td>${r.motivos || '-'}</td>
            </tr>
          `
        })
        .join('')

      contentHtml += `
        <div class="employee-section">
          <div class="emp-header">
            <h2>${first.nome}</h2>
            <p><strong>Matrícula:</strong> ${matricula} | <strong>Departamento:</strong> ${first.departmentName} | <strong>Período:</strong> ${first.periodoPonto}</p>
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
            <div class="summary-box">
              <span>Horas Trabalhadas (dias)</span>
              <strong>${diasTrab.toFixed(2)}</strong>
            </div>
            <div class="summary-box">
              <span>Faltas</span>
              <strong>${faltas}</strong>
            </div>
            <div class="summary-box">
              <span>Abonos</span>
              <strong>${abonos}</strong>
            </div>
          </div>
        </div>
      `
    })

    const html = `
      <html>
        <head>
          <title>Espelho de Ponto - Relatório</title>
          <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 30px; color: #1e293b; background: #fff; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #2563eb; padding-bottom: 15px; }
            h1 { color: #1e3a8a; margin: 0; font-size: 26px; font-weight: 700; }
            .header p { color: #64748b; margin-top: 8px; font-size: 14px; }
            .employee-section { margin-bottom: 50px; page-break-inside: avoid; }
            .emp-header { margin-bottom: 20px; background: #f8fafc; border-left: 4px solid #3b82f6; padding: 15px 20px; border-radius: 0 8px 8px 0; }
            .emp-header h2 { margin: 0 0 8px 0; font-size: 18px; color: #0f172a; }
            .emp-header p { margin: 0; font-size: 13px; color: #475569; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 12px; }
            th, td { border-bottom: 1px solid #e2e8f0; padding: 10px 12px; text-align: left; }
            th { background-color: #f1f5f9; font-weight: 700; color: #475569; text-transform: uppercase; font-size: 11px; border-bottom: 2px solid #cbd5e1; }
            td { color: #334155; }
            .summary { display: flex; gap: 20px; margin-top: 25px; }
            .summary-box { flex: 1; background: #eff6ff; border: 1px solid #bfdbfe; padding: 15px; border-radius: 8px; display: flex; flex-direction: column; align-items: center; justify-content: center; }
            .summary-box span { font-size: 12px; color: #475569; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 5px; }
            .summary-box strong { font-size: 20px; color: #1d4ed8; }
            @media print {
              body { padding: 0; }
              .employee-section { page-break-after: always; }
              .employee-section:last-child { page-break-after: auto; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Relatório Executivo - Espelho de Ponto</h1>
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
        ? records.filter((r) => selectedMatriculas.has(r.matricula || 'N/A'))
        : records.filter((r) =>
            filteredEmployees.some((e) => e.matricula === (r.matricula || 'N/A')),
          )

    const sortedRecords = [...recordsToExport].sort((a, b) => {
      if (a.matricula !== b.matricula) return (a.matricula || '').localeCompare(b.matricula || '')
      const [d1, m1, y1] = (a.dia || '').split('/')
      const [d2, m2, y2] = (b.dia || '').split('/')
      if (!y1 || !y2) return 0
      return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
    })

    const ALL_KEYS = [
      'matricula',
      'nome',
      'departmentName',
      'localizacao',
      'dia',
      'batidas',
      'horasTrabalhadasDias',
      'motivos',
    ]
    const HEADERS = [
      'Matrícula',
      'Nome',
      'Departamento',
      'Localização',
      'Dia',
      'Batidas',
      'Horas Trab. (dias)',
      'Status/Abono',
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
      const hasDia = Boolean(r.dia && r.dia !== '-')
      const hasBatidas = Boolean(
        (r.batidas && r.batidas !== '-') || (r.entrada1 && r.entrada1 !== '-'),
      )
      const hasHoras = Boolean(r.horasTrabalhadasDias && r.horasTrabalhadasDias !== '-')

      if (hasDia && hasBatidas && hasHoras) {
        const valDias = parseFloat(r.horasTrabalhadasDias?.replace(',', '.') || '0')
        totalHorasDias += valDias > 0 ? valDias : 1.0
      }
      if (r.matricula) uniqueEmployees.add(r.matricula)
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
              Gerencie a frequência de forma escalável. Mais de 1000 colaboradores suportados.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
            <TabsList className="w-full sm:w-auto">
              <TabsTrigger value="registros" className="flex-1 sm:flex-none">
                Registros Diários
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
                    Faça o upload do espelho de ponto para visualizar a frequência consolidada.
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
                            <TableHead className="w-[20%] hidden md:table-cell text-xs font-semibold tracking-wider uppercase">
                              Departamento
                            </TableHead>
                            <TableHead className="w-[15%] hidden lg:table-cell text-xs font-semibold tracking-wider uppercase">
                              Localização
                            </TableHead>
                            <TableHead className="w-[110px] text-center text-xs font-semibold tracking-wider uppercase">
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
                              <TableCell
                                className="truncate text-sm text-slate-500 hidden md:table-cell pr-4"
                                title={e.departmentName}
                              >
                                {e.departmentName}
                              </TableCell>
                              <TableCell
                                className="truncate text-sm text-slate-500 hidden lg:table-cell pr-4"
                                title={e.localizacao}
                              >
                                {e.localizacao}
                              </TableCell>
                              <TableCell className="text-center px-2">
                                <div className="flex items-center justify-center gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() =>
                                      setViewingEmployee({
                                        matricula: e.matricula,
                                        nome: e.nome,
                                        departmentName: e.departmentName,
                                        periodoPonto: e.periodoPonto,
                                      })
                                    }
                                    className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                    title="Ver Espelho de Ponto"
                                  >
                                    <Eye className="h-4 w-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => {
                                      setSelectedMatriculas(new Set([e.matricula]))
                                      setIsBulkEditModalOpen(true)
                                    }}
                                    className="h-8 w-8 text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                                    title="Editar Registros"
                                  >
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                          {paginatedEmployees.length === 0 && (
                            <TableRow>
                              <TableCell
                                colSpan={6}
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
                      Dias de trabalho acumulados no período usando regras estritas.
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
