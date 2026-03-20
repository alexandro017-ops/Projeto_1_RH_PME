import { useState } from 'react'
import {
  CalendarOff,
  PlusCircle,
  UploadCloud,
  Search,
  Edit2,
  Trash2,
  Download,
  AlertCircle,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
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

  const isDivergent = (freq: FrequencyRecord) => {
    if (!freq.dailyRecords) return false
    return freq.dailyRecords.some((dr) => {
      const w = parseFloat(dr.horasTrabalhadas.replace(',', '.') || '0')
      const m = (dr.motivos || '').toLowerCase()
      const isAbsence =
        m.includes('falta') || m.includes('atestado') || m.includes('médico') || m.includes('abono')
      return isAbsence && w > 0
    })
  }

  const getExportRows = (list: FrequencyRecord[]) => {
    const rows: Record<string, any>[] = []
    list.forEach((f) => {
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

  const handleExport = (format: 'csv' | 'excel' | 'pdf', idsToExport?: string[]) => {
    const list = idsToExport
      ? filtered.filter((f) => idsToExport.includes(f.id))
      : selectedIds.length > 0
        ? filtered.filter((f) => selectedIds.includes(f.id))
        : filtered

    if (!list.length) {
      return toast({
        title: 'Aviso',
        description: 'Nenhum dado encontrado para exportar.',
        variant: 'destructive',
      })
    }

    if (format === 'pdf') {
      const printWindow = window.open('', '_blank')
      if (!printWindow) return

      const html = `
        <!DOCTYPE html>
        <html>
          <head>
            <title>Espelho de Ponto Individual</title>
            <style>
              @page { size: A4 portrait; margin: 15mm; }
              body { font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; font-size: 11px; color: #1e293b; margin: 0; padding: 20px; background: white; }
              .btn-print { position: fixed; top: 20px; right: 20px; padding: 8px 16px; background-color: #2563eb; color: #fff; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; font-size: 11px; box-shadow: 0 1px 2px rgba(0,0,0,0.05); }
              .btn-print:hover { background-color: #1d4ed8; }
              .page-break { page-break-after: always; padding-bottom: 20px; margin-bottom: 20px; }
              .page-break:last-child { page-break-after: auto; }
              .header-container { border-bottom: 2px solid #e2e8f0; padding-bottom: 12px; margin-bottom: 16px; }
              .brand { font-size: 14px; font-weight: 800; color: #2563eb; letter-spacing: -0.5px; margin-bottom: 4px; }
              h1 { font-size: 20px; margin: 0 0 4px 0; color: #0f172a; font-weight: 700; }
              .subtitle { font-size: 11px; color: #64748b; }
              .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 16px; background: #f8fafc; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; margin-bottom: 20px; }
              .info-item { font-size: 11px; }
              .info-label { font-weight: 600; color: #475569; display: inline-block; width: 90px; }
              .info-value { font-weight: 500; color: #0f172a; }
              table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
              th, td { border: 1px solid #cbd5e1; padding: 6px 8px; text-align: left; }
              th { background-color: #f1f5f9; font-weight: 600; font-size: 9px; color: #334155; text-transform: uppercase; }
              tbody tr:nth-child(even) td { background-color: #f8fafc; }
              .text-center { text-align: center; }
              .badge-sim { background-color: #d1fae5; color: #065f46; border: 1px solid #a7f3d0; padding: 2px 6px; border-radius: 4px; font-size: 9px; font-weight: 700; display: inline-block; }
              .summary { display: flex; gap: 12px; margin-top: 20px; }
              .summary-box { background: #f1f5f9; padding: 12px; border-radius: 6px; border: 1px solid #e2e8f0; flex: 1; text-align: center; }
              .summary-title { font-size: 9px; color: #64748b; text-transform: uppercase; font-weight: 700; margin-bottom: 4px; }
              .summary-value { font-size: 18px; font-weight: 800; color: #0f172a; }
              .val-red { color: #dc2626; }
              .val-green { color: #16a34a; }
              .val-orange { color: #d97706; }
              .val-blue { color: #2563eb; }
              .signature-section { margin-top: 60px; display: flex; justify-content: space-around; padding-bottom: 20px; }
              .signature-box { text-align: center; width: 220px; }
              .signature-line { border-top: 1px solid #94a3b8; margin-bottom: 8px; }
              .signature-text { font-size: 10px; color: #64748b; }
              @media print { 
                .no-print { display: none !important; } 
                body { padding: 0; }
                .page-break { page-break-after: always; padding: 0; margin: 0; }
                .info-grid { border: 1px solid #000; background: transparent; }
                .summary-box { border: 1px solid #000; background: transparent; }
              }
            </style>
          </head>
          <body>
            <button class="btn-print no-print" onclick="window.print()">Imprimir PDF</button>
            ${list
              .map((f) => {
                const emp = getEmployee(f.employeeId)
                const drs = f.dailyRecords || []
                let w = 0,
                  a = 0,
                  m = 0,
                  ab = 0
                drs.forEach((dr) => {
                  const wt = parseFloat(dr.horasTrabalhadas.replace(',', '.') || '0')
                  if (wt > 0) w += wt
                  const mot = (dr.motivos || '').toLowerCase()
                  if (mot.includes('falta')) a++
                  if (mot.includes('atestado') || mot.includes('médico')) m++
                  if (mot.includes('abono')) ab++
                })

                return `
              <div class="page-break">
                <div class="header-container">
                  <div class="brand">PORTAL RH PME</div>
                  <h1>Espelho de Ponto Individual</h1>
                  <div class="subtitle">Fechamento Mensal de Frequência - Gerado em ${new Date().toLocaleString('pt-BR')}</div>
                </div>
                
                <div class="info-grid">
                  <div class="info-item"><span class="info-label">Colaborador:</span> <span class="info-value">${emp?.name || '-'}</span></div>
                  <div class="info-item"><span class="info-label">Matrícula:</span> <span class="info-value">${f.matricula || emp?.matricula || '-'}</span></div>
                  <div class="info-item"><span class="info-label">Departamento:</span> <span class="info-value">${f.departmentCode || emp?.deptCode || '-'} - ${f.departmentName || emp?.department || '-'}</span></div>
                  <div class="info-item"><span class="info-label">Período:</span> <span class="info-value">${new Date(f.startDate).toLocaleDateString('pt-BR')} a ${new Date(f.endDate).toLocaleDateString('pt-BR')}</span></div>
                  <div class="info-item"><span class="info-label">CPF:</span> <span class="info-value">${emp?.cpf || '-'}</span></div>
                  <div class="info-item"><span class="info-label">Admissão:</span> <span class="info-value">${emp?.hireDate ? new Date(emp.hireDate).toLocaleDateString('pt-BR') : '-'}</span></div>
                </div>

                <table>
                  <thead>
                    <tr>
                      <th style="width: 70px">Data</th>
                      <th style="width: 50px">Dia</th>
                      <th>Batidas</th>
                      <th class="text-center" style="width: 80px">Horas Extras</th>
                      <th class="text-center" style="width: 100px">Dias Trabalhados</th>
                      <th>Motivo / Ocorrência</th>
                    </tr>
                  </thead>
                  <tbody>
                    ${
                      drs.length === 0
                        ? `<tr><td colspan="6" class="text-center">Sem registros diários detalhados.</td></tr>`
                        : drs
                            .map((dr) => {
                              const dp = dr.date.split('-')
                              const dObj = new Date(Number(dp[0]), Number(dp[1]) - 1, Number(dp[2]))
                              const isWknd = dObj.getDay() === 0 || dObj.getDay() === 6
                              const hasMotiv = dr.motivos && dr.motivos.trim().length > 0
                              const tr = parseFloat(dr.horasTrabalhadas.replace(',', '.') || '0')
                              return `
                        <tr style="${isWknd ? 'background-color: #f8fafc;' : ''}">
                          <td>${dObj.toLocaleDateString('pt-BR')}</td>
                          <td>${dObj.toLocaleDateString('pt-BR', { weekday: 'short' })}</td>
                          <td>${dr.batidas || '-'}</td>
                          <td class="text-center">${dr.horasExtras || '-'}</td>
                          <td class="text-center ${tr > 0 ? 'val-green' : ''}" style="font-weight: ${tr > 0 ? '700' : 'normal'}">${dr.horasTrabalhadas}</td>
                          <td style="${hasMotiv ? 'font-weight: 600;' : ''}">${dr.motivos || '-'}</td>
                        </tr>
                        `
                            })
                            .join('')
                    }
                  </tbody>
                </table>

                <div class="summary">
                  <div class="summary-box">
                    <div class="summary-title">Dias Trabalhados</div>
                    <div class="summary-value val-green">${w}</div>
                  </div>
                  <div class="summary-box">
                    <div class="summary-title">Faltas (Dias)</div>
                    <div class="summary-value val-red">${a}</div>
                  </div>
                  <div class="summary-box">
                    <div class="summary-title">Atestados/Médico</div>
                    <div class="summary-value val-orange">${m}</div>
                  </div>
                  <div class="summary-box">
                    <div class="summary-title">Abonos</div>
                    <div class="summary-value val-blue">${ab}</div>
                  </div>
                </div>

                <div class="signature-section">
                  <div class="signature-box">
                    <div class="signature-line"></div>
                    <div class="signature-text">Assinatura do Colaborador</div>
                  </div>
                  <div class="signature-box">
                    <div class="signature-line"></div>
                    <div class="signature-text">Responsável DP / RH</div>
                  </div>
                </div>
              </div>
              `
              })
              .join('')}
          </body>
        </html>
      `
      printWindow.document.write(html)
      printWindow.document.close()
      return
    }

    const rows = getExportRows(list)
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
              <Button variant="outline" title="Exportar Seleção Analítica">
                <Download className="mr-2 h-4 w-4" /> Exportar{' '}
                {selectedIds.length > 0 && `(${selectedIds.length})`}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => handleExport('pdf')} className="cursor-pointer">
                Exportar como PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('excel')} className="cursor-pointer">
                Exportar como Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('csv')} className="cursor-pointer">
                Exportar como CSV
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
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20 sticky top-0 z-20">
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
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-30 shadow-sm">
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
                <TableHead className="text-right pr-6 sticky right-0 bg-muted/90 backdrop-blur-sm shadow-[-4px_0_12px_-6px_rgba(0,0,0,0.1)] z-30">
                  Ações
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((freq) => {
                const emp = getEmployee(freq.employeeId)
                const divergent = isDivergent(freq)
                return (
                  <TableRow
                    key={freq.id}
                    className={`hover:bg-muted/50 transition-colors group ${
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
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        {emp?.name || 'Desconhecido'}
                        {divergent && (
                          <TooltipProvider delayDuration={300}>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <AlertCircle className="h-4 w-4 text-destructive cursor-help" />
                              </TooltipTrigger>
                              <TooltipContent className="bg-destructive text-destructive-foreground font-semibold border-destructive/20 shadow-md">
                                <p>Divergência detectada</p>
                                <p className="text-xs font-normal opacity-90 mt-1">
                                  Horas lançadas em dia de ausência (Falta/Atestado/Abono).
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        )}
                      </div>
                    </TableCell>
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
                    <TableCell className="text-right pr-4 sticky right-0 bg-card group-hover:bg-muted/50 transition-colors shadow-[-4px_0_12px_-6px_rgba(0,0,0,0.1)] z-20">
                      <div className="flex justify-end gap-1">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Exportar este registro"
                              className="hover:bg-primary/10 hover:text-primary"
                            >
                              <Download className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleExport('pdf', [freq.id])}
                              className="cursor-pointer"
                            >
                              Exportar PDF
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleExport('excel', [freq.id])}
                              className="cursor-pointer"
                            >
                              Exportar Excel
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleExport('csv', [freq.id])}
                              className="cursor-pointer"
                            >
                              Exportar CSV
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>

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
