import { useState } from 'react'
import {
  Search,
  PlusCircle,
  MoreHorizontal,
  Edit,
  Copy,
  Trash,
  FileDown,
  Printer,
} from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Checkbox } from '@/components/ui/checkbox'
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'
import { EmployeeForm } from './employees/EmployeeForm'
import { EmployeeProfile } from './employees/EmployeeProfile'
import { EmployeeImportModal } from './employees/EmployeeImportModal'
import { ImportSummaryModal, type ImportSummaryData } from './employees/ImportSummaryModal'
import { useToast } from '@/hooks/use-toast'

export default function Employees() {
  const { employees, deleteEmployee, deleteEmployees } = useHrStore()
  const { toast } = useToast()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'duplicate'>('create')
  const [actionEmp, setActionEmp] = useState<Employee | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [empToDelete, setEmpToDelete] = useState<Employee | null>(null)

  const [selectedEmpIds, setSelectedEmpIds] = useState<string[]>([])
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)

  const [summaryOpen, setSummaryOpen] = useState(false)
  const [summaryData, setSummaryData] = useState<ImportSummaryData[]>([])

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.department?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.matricula?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.cpf?.includes(searchTerm),
  )

  const handleEdit = (emp: Employee) => {
    setActionEmp(emp)
    setFormMode('edit')
    setFormOpen(true)
  }
  const handleDuplicate = (emp: Employee) => {
    setActionEmp(emp)
    setFormMode('duplicate')
    setFormOpen(true)
  }
  const handleDelete = (emp: Employee) => {
    setEmpToDelete(emp)
    setDeleteOpen(true)
  }

  const confirmDelete = () => {
    if (empToDelete) {
      deleteEmployee(empToDelete.id)
      toast({ title: 'Sucesso', description: 'Colaborador removido.' })
      if (selectedEmp?.id === empToDelete.id) setSelectedEmp(null)
      setSelectedEmpIds((prev) => prev.filter((id) => id !== empToDelete.id))
    }
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedEmpIds(filtered.map((e) => e.id))
    } else {
      setSelectedEmpIds([])
    }
  }

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedEmpIds((prev) => [...prev, id])
    } else {
      setSelectedEmpIds((prev) => prev.filter((i) => i !== id))
    }
  }

  const confirmBulkDelete = () => {
    deleteEmployees(selectedEmpIds)
    toast({ title: 'Sucesso', description: `${selectedEmpIds.length} colaboradores removidos.` })
    setSelectedEmpIds([])
    setBulkDeleteOpen(false)
  }

  const handleExportExcel = () => {
    const headers = ['Matrícula', 'Nome', 'CPF', 'Nº Dpto', 'Nome Dpto', 'Admissão', 'Salário']
    const rows = filtered.map((emp) =>
      [
        emp.matricula || '',
        emp.name || '',
        emp.cpf || '',
        emp.deptCode || '',
        emp.department || '',
        emp.hireDate ? new Date(emp.hireDate + 'T00:00:00').toLocaleDateString('pt-BR') : '',
        emp.salary || '0',
      ].join(';'),
    )
    const csvContent = '\uFEFF' + headers.join(';') + '\n' + rows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'relatorio_efetivo_dp.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast({ title: 'Exportação Concluída', description: 'Arquivo baixado para manipulação.' })
  }

  const handleExportPDF = () => {
    window.print()
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0)
  }

  return (
    <>
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #print-container, #print-container * { visibility: visible; }
          #print-container {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page { margin: 1cm; size: A4 portrait; }
        }
      `}</style>

      {/* Main App View (Hidden during print) */}
      <div className="space-y-6 animate-fade-in-up print:hidden">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Efetivo de Colaboradores</h1>
            <p className="text-muted-foreground">
              Gerencie o time e visualize informações cadastrais e financeiras.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {selectedEmpIds.length > 0 && (
              <Button
                variant="destructive"
                className="gap-2 bg-destructive/10 text-destructive hover:bg-destructive hover:text-destructive-foreground transition-colors animate-fade-in"
                onClick={() => setBulkDeleteOpen(true)}
              >
                <Trash className="h-4 w-4" /> Excluir Selecionados ({selectedEmpIds.length})
              </Button>
            )}
            <Button
              variant="outline"
              className="gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 hover:text-emerald-800 border-emerald-200"
              onClick={handleExportExcel}
            >
              <FileDown className="h-4 w-4" /> Exportar Excel
            </Button>
            <Button
              variant="outline"
              className="gap-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 hover:text-indigo-800 border-indigo-200"
              onClick={handleExportPDF}
            >
              <Printer className="h-4 w-4" /> Exportar PDF
            </Button>
            <EmployeeImportModal
              onImportComplete={(data) => {
                setSummaryData(data)
                setSummaryOpen(true)
              }}
            />
            <Button
              onClick={() => {
                setFormMode('create')
                setActionEmp(null)
                setFormOpen(true)
              }}
            >
              <PlusCircle className="mr-2 h-4 w-4" /> Adicionar
            </Button>
          </div>
        </div>

        <Card className="shadow-sm">
          <CardContent className="p-0">
            <div className="p-4 border-b">
              <div className="relative max-w-sm">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Buscar por nome, matrícula, CPF ou dpto..."
                  className="pl-9"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[50px] text-center">
                    <Checkbox
                      checked={filtered.length > 0 && selectedEmpIds.length === filtered.length}
                      onCheckedChange={(c) => handleSelectAll(c as boolean)}
                      aria-label="Selecionar todos"
                    />
                  </TableHead>
                  <TableHead className="w-[120px]">Matrícula</TableHead>
                  <TableHead>Nome</TableHead>
                  <TableHead>CPF</TableHead>
                  <TableHead>Nº e Nome do Departamento</TableHead>
                  <TableHead>Admissão</TableHead>
                  <TableHead className="text-right">Salário</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="h-24 text-center text-muted-foreground">
                      Nenhum colaborador encontrado.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((emp) => (
                    <TableRow
                      key={emp.id}
                      className={
                        selectedEmpIds.includes(emp.id)
                          ? 'bg-muted/50 cursor-pointer transition-colors'
                          : 'cursor-pointer hover:bg-muted/50 transition-colors'
                      }
                      onClick={() => setSelectedEmp(emp)}
                    >
                      <TableCell onClick={(e) => e.stopPropagation()} className="text-center">
                        <Checkbox
                          checked={selectedEmpIds.includes(emp.id)}
                          onCheckedChange={(c) => handleSelectOne(emp.id, c as boolean)}
                          aria-label={`Selecionar ${emp.name}`}
                        />
                      </TableCell>
                      <TableCell className="font-medium text-muted-foreground">
                        {emp.matricula}
                      </TableCell>
                      <TableCell className="flex items-center gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage
                            src={`https://img.usecurling.com/ppl/thumbnail?gender=${emp.gender}&seed=${emp.avatarSeed}`}
                          />
                          <AvatarFallback>{emp.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <span className="font-semibold">{emp.name}</span>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{emp.cpf || '-'}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          {emp.deptCode && (
                            <span className="font-medium text-sm text-foreground">
                              {emp.deptCode}
                            </span>
                          )}
                          <span className="text-xs text-muted-foreground">{emp.department}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        {emp.hireDate
                          ? new Date(emp.hireDate + 'T00:00:00').toLocaleDateString('pt-BR')
                          : '-'}
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(emp.salary || 0)}
                      </TableCell>
                      <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-end gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-primary hover:bg-primary/10"
                            onClick={() => handleEdit(emp)}
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-8 w-8">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => handleDuplicate(emp)}>
                                <Copy className="mr-2 h-4 w-4" /> Duplicar
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(emp)}
                                className="text-destructive"
                              >
                                <Trash className="mr-2 h-4 w-4" /> Excluir
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <EmployeeProfile
          employee={selectedEmp}
          open={!!selectedEmp}
          onOpenChange={(o) => !o && setSelectedEmp(null)}
        />
        <EmployeeForm
          open={formOpen}
          onOpenChange={setFormOpen}
          employee={actionEmp}
          mode={formMode}
        />
        <ImportSummaryModal open={summaryOpen} onOpenChange={setSummaryOpen} data={summaryData} />

        <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir colaborador?</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja remover {empToDelete?.name}? Esta ação não poderá ser
                desfeita.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={confirmDelete}
              >
                Excluir
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Excluir {selectedEmpIds.length} colaboradores?</AlertDialogTitle>
              <AlertDialogDescription>
                Tem certeza que deseja remover os colaboradores selecionados? Esta ação não poderá
                ser desfeita e os registros serão permanentemente apagados do sistema.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancelar</AlertDialogCancel>
              <AlertDialogAction
                className="bg-destructive hover:bg-destructive/90"
                onClick={confirmBulkDelete}
              >
                Excluir Selecionados
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>

      {/* Hidden Print Container for High-Quality PDF Export */}
      <div id="print-container" className="hidden text-black bg-white min-h-screen">
        <div className="flex flex-col h-full w-full">
          <div className="border-b-4 border-slate-900 pb-4 mb-6 flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 mb-1 tracking-tight">
                Relatório de Efetivo
              </h1>
              <h2 className="text-lg text-slate-600 font-medium">Administração de Pessoal</h2>
            </div>
            <div className="text-right">
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">
                Data de Emissão
              </p>
              <p className="text-base font-semibold text-slate-800">
                {new Date().toLocaleDateString('pt-BR')}
              </p>
            </div>
          </div>

          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-100 border-b-2 border-slate-300">
                <th className="py-3 px-3 font-bold text-slate-800">Matrícula</th>
                <th className="py-3 px-3 font-bold text-slate-800">Nome</th>
                <th className="py-3 px-3 font-bold text-slate-800">CPF</th>
                <th className="py-3 px-3 font-bold text-slate-800">Departamento</th>
                <th className="py-3 px-3 font-bold text-slate-800">Admissão</th>
                <th className="py-3 px-3 font-bold text-slate-800 text-right">Salário</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((emp, i) => (
                <tr key={emp.id} className={i % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                  <td className="py-2 px-3 border-b border-slate-200 text-slate-600 font-medium">
                    {emp.matricula}
                  </td>
                  <td className="py-2 px-3 border-b border-slate-200 font-bold text-slate-800">
                    {emp.name}
                  </td>
                  <td className="py-2 px-3 border-b border-slate-200 text-slate-600">
                    {emp.cpf || '-'}
                  </td>
                  <td className="py-2 px-3 border-b border-slate-200 text-slate-600">
                    {emp.deptCode && <span className="font-semibold mr-1">{emp.deptCode}</span>}
                    {emp.department}
                  </td>
                  <td className="py-2 px-3 border-b border-slate-200 text-slate-600">
                    {emp.hireDate
                      ? new Date(emp.hireDate + 'T00:00:00').toLocaleDateString('pt-BR')
                      : '-'}
                  </td>
                  <td className="py-2 px-3 border-b border-slate-200 text-slate-800 font-medium text-right">
                    {formatCurrency(emp.salary || 0)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-8 pt-4 border-t border-slate-200 text-center text-slate-500 text-xs font-medium">
            Documento gerado automaticamente pelo Portal RH PME • {filtered.length} registros
            listados.
          </div>
        </div>
      </div>
    </>
  )
}
