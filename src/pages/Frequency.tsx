import { useState } from 'react'
import { CalendarOff, PlusCircle, UploadCloud, Search, Edit2, Trash2, Download } from 'lucide-react'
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Checkbox } from '@/components/ui/checkbox'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { FrequencyFormModal } from './frequency/FrequencyFormModal'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyRecord } from '@/lib/types'

export default function Frequency() {
  const { frequencies, employees, deleteFrequency, deleteFrequencies } = useHrStore()
  const { toast } = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editFreq, setEditFreq] = useState<FrequencyRecord | null>(null)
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

  const getExportRows = () => {
    const rows: Record<string, any>[] = []
    filtered.forEach((f) => {
      const emp = getEmployee(f.employeeId)
      const records = f.dailyRecords || []

      const baseRow = {
        Matrícula: f.matricula || emp?.matricula || '-',
        'Número do Departamento': f.departmentCode || emp?.deptCode || '-',
        Departamento: f.departmentName || emp?.department || '-',
        Nome: emp?.name || '-',
        CPF: emp?.cpf || '-',
        'Data de Admissão': emp?.hireDate
          ? new Date(emp.hireDate).toLocaleDateString('pt-BR')
          : '-',
        'Data de Demissão': emp?.dismissalDate
          ? new Date(emp.dismissalDate).toLocaleDateString('pt-BR')
          : '',
        Localização: 'Matriz / Sede',
        'Regime de trabalho': emp?.escala || '-',
      }

      if (records.length === 0) {
        rows.push({
          ...baseRow,
          ATRAS: '',
          Afastamento: '',
          'Afastamentos (dias)': '',
          Batidas: '',
          Dia: `${new Date(f.startDate).toLocaleDateString('pt-BR')} a ${new Date(
            f.endDate,
          ).toLocaleDateString('pt-BR')}`,
          'Horas Extr': '',
          'Horas Trabalhadas (dias)': f.daysWorked,
          'Motivo(s)': f.reason,
        })
      } else {
        records.forEach((dr) => {
          const isAfast =
            dr.motivos.toLowerCase().includes('atestado') ||
            dr.motivos.toLowerCase().includes('médico')

          const dParts = dr.date.split('-')
          const dObj = new Date(Number(dParts[0]), Number(dParts[1]) - 1, Number(dParts[2]))

          rows.push({
            ...baseRow,
            ATRAS: '',
            Afastamento: isAfast ? 'Sim' : '',
            'Afastamentos (dias)': isAfast ? '1' : '',
            Batidas: dr.batidas,
            Dia: dObj.toLocaleDateString('pt-BR'),
            'Horas Extr': dr.horasExtras,
            'Horas Trabalhadas (dias)': dr.horasTrabalhadas,
            'Motivo(s)': dr.motivos,
          })
        })
      }
    })
    return rows
  }

  const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
    const rows = getExportRows()
    if (!rows.length) {
      return toast({
        title: 'Aviso',
        description: 'Nenhum dado encontrado para exportar.',
        variant: 'destructive',
      })
    }

    const headers = Object.keys(rows[0])

    if (format === 'csv') {
      const csvContent = [
        headers.join(','),
        ...rows.map((r) =>
          headers.map((h) => `"${(r[h] || '').toString().replace(/"/g, '""')}"`).join(','),
        ),
      ].join('\n')
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `frequencias_detalhadas_${new Date().toISOString().split('T')[0]}.csv`
      link.click()
    } else if (format === 'excel') {
      const html = `<html xmlns:x="urn:schemas-microsoft-com:office:excel">
        <head><meta charset="utf-8"></head>
        <body>
          <table border="1">
            <thead><tr>${headers.map((h) => `<th style="background:#f0f0f0;">${h}</th>`).join('')}</tr></thead>
            <tbody>${rows.map((r) => `<tr>${headers.map((h) => `<td>${r[h] || ''}</td>`).join('')}</tr>`).join('')}</tbody>
          </table>
        </body>
      </html>`
      const blob = new Blob([html], { type: 'application/vnd.ms-excel' })
      const link = document.createElement('a')
      link.href = URL.createObjectURL(blob)
      link.download = `frequencias_detalhadas_${new Date().toISOString().split('T')[0]}.xls`
      link.click()
    } else if (format === 'pdf') {
      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Relatório de Frequência</title>
            <style>
              @page { size: landscape; margin: 12mm; }
              body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 10px; color: #1f2937; margin: 0; padding: 20px; background: white; }
              .header-container { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #e5e7eb; }
              .brand { font-size: 18px; font-weight: 800; color: #2563eb; letter-spacing: -0.5px; margin-bottom: 4px; }
              h1 { font-size: 20px; margin: 0 0 4px 0; color: #111827; font-weight: 700; }
              .subtitle { font-size: 11px; color: #6b7280; }
              .meta-info { text-align: right; }
              .meta-info p { margin: 0 0 8px 0; color: #6b7280; font-size: 10px; }
              .btn-print { padding: 8px 16px; background-color: #2563eb; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 11px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
              .btn-print:hover { background-color: #1d4ed8; }
              table { width: 100%; border-collapse: separate; border-spacing: 0; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden; }
              th, td { border-bottom: 1px solid #e5e7eb; border-right: 1px solid #e5e7eb; padding: 8px 12px; text-align: left; }
              th:last-child, td:last-child { border-right: none; }
              tbody tr:last-child td { border-bottom: none; }
              th { background-color: #f9fafb; font-weight: 600; font-size: 9px; color: #4b5563; text-transform: uppercase; letter-spacing: 0.5px; }
              tbody tr:nth-child(even) { background-color: #fcfcfd; }
              .badge { display: inline-flex; align-items: center; justify-content: center; padding: 2px 8px; border-radius: 9999px; font-size: 8px; font-weight: 700; text-transform: uppercase; }
              .badge-sim { background-color: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; }
              .badge-nao { background-color: #f3f4f6; color: #374151; border: 1px solid #e5e7eb; }
              .footer { margin-top: 32px; text-align: center; font-size: 9px; color: #9ca3af; }
              @media print { 
                .no-print { display: none !important; } 
                body { padding: 0; }
                table { border-radius: 0; border: 1px solid #e5e7eb; }
              }
            </style>
          </head>
          <body>
            <div class="header-container">
              <div>
                <div class="brand">PORTAL RH PME</div>
                <h1>Relatório Analítico de Frequência</h1>
                <div class="subtitle">Visão consolidada de batidas, horas extras e motivos de ocorrência.</div>
              </div>
              <div class="meta-info">
                <p>Gerado em: <strong>${new Date().toLocaleString('pt-BR')}</strong></p>
                <button class="btn-print no-print" onclick="window.print()">Imprimir PDF</button>
              </div>
            </div>
            <table>
              <thead>
                <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
              </thead>
              <tbody>
                ${rows
                  .map(
                    (r) =>
                      `<tr>${headers
                        .map((h) => {
                          let val = r[h] || ''
                          if (h === 'Afastamento' && val === 'Sim')
                            val = '<span class="badge badge-sim">SIM</span>'
                          return `<td>${val}</td>`
                        })
                        .join('')}</tr>`,
                  )
                  .join('')}
              </tbody>
            </table>
            <div class="footer">
              Este é um documento oficial gerado automaticamente pelo sistema Portal RH PME.
            </div>
          </body>
        </html>
      `
      printWindow.document.write(html)
      printWindow.document.close()
    }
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
            Visualize, audite e exporte as marcações de ponto diárias dos colaboradores.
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
                    Esta ação não pode ser desfeita e impactará o cálculo.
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

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" title="Exportar Relatório Analítico">
                <Download className="mr-2 h-4 w-4" /> Exportar
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleExport('csv')} className="cursor-pointer">
                Exportar como CSV
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')} className="cursor-pointer">
                Exportar como Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('pdf')} className="cursor-pointer">
                Exportar como PDF
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Ponto
          </Button>
          <Button
            onClick={() => {
              setEditFreq(null)
              setFormOpen(true)
            }}
          >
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
                <TableHead>Matrícula</TableHead>
                <TableHead>Colaborador</TableHead>
                <TableHead>Nº Departamento</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead className="text-center">Dias Trab.</TableHead>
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
                    <TableCell className="font-semibold text-muted-foreground">
                      {freq.matricula || emp?.matricula || '-'}
                    </TableCell>
                    <TableCell className="font-medium">{emp?.name || 'Desconhecido'}</TableCell>
                    <TableCell className="text-muted-foreground">
                      {freq.departmentCode || emp?.deptCode || '-'}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {freq.departmentName || emp?.department || '-'}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-xs">
                      {new Date(freq.startDate).toLocaleDateString('pt-BR')} -{' '}
                      {new Date(freq.endDate).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="max-w-[150px] truncate text-xs" title={freq.reason}>
                        {freq.reason}
                      </div>
                    </TableCell>
                    <TableCell className="text-center font-bold text-emerald-600">
                      {freq.daysWorked}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={
                          freq.status === 'Aprovado'
                            ? 'border-emerald-500 text-emerald-600 bg-emerald-50'
                            : freq.status === 'Rejeitado'
                              ? 'border-destructive text-destructive bg-destructive/10'
                              : 'border-amber-500 text-amber-600 bg-amber-50'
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
                          onClick={() => handleEdit(freq)}
                          title="Detalhar e Editar Diariamente"
                          className="hover:bg-primary/10 hover:text-primary"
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
    </div>
  )
}
