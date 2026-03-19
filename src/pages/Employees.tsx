import { useState } from 'react'
import { Search, PlusCircle, MoreHorizontal, Edit, Copy, Trash, Download } from 'lucide-react'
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
import { Badge } from '@/components/ui/badge'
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
import useHrStore from '@/stores/useHrStore'
import { Employee } from '@/lib/types'
import { EmployeeForm } from './employees/EmployeeForm'
import { EmployeeProfile } from './employees/EmployeeProfile'
import { EmployeeImportModal } from './employees/EmployeeImportModal'
import { useToast } from '@/hooks/use-toast'

export default function Employees() {
  const { employees, deleteEmployee } = useHrStore()
  const { toast } = useToast()

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedEmp, setSelectedEmp] = useState<Employee | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'duplicate'>('create')
  const [actionEmp, setActionEmp] = useState<Employee | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [empToDelete, setEmpToDelete] = useState<Employee | null>(null)

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.matricula.toLowerCase().includes(searchTerm.toLowerCase()),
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
    }
  }

  const handleExport = () => {
    const headers = [
      'Matricula',
      'Nome',
      'Admissão',
      'Salário',
      'Cód Dpto',
      'Descrição Dpto',
      'CPF',
      'Escala',
    ]
    const rows = employees.map((emp) =>
      [
        emp.matricula,
        emp.name,
        emp.hireDate ? new Date(emp.hireDate + 'T00:00:00').toLocaleDateString('pt-BR') : '',
        emp.salary || '',
        emp.deptCode || '',
        emp.department || '',
        emp.cpf || '',
        emp.escala || '',
      ].join(';'),
    )
    const csvContent = headers.join(';') + '\n' + rows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'colaboradores_export.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast({ title: 'Exportação Concluída', description: 'Lista atual de colaboradores exportada.' })
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Colaboradores</h1>
          <p className="text-muted-foreground">Gerencie o time e os dados da sua equipe.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2" onClick={handleExport}>
            <Download className="h-4 w-4" /> Exportar
          </Button>
          <EmployeeImportModal />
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
                placeholder="Buscar por nome, matrícula ou departamento..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Colaborador</TableHead>
                <TableHead>Matrícula</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Cargo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-24 text-center text-muted-foreground">
                    Nenhum colaborador encontrado.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((emp) => (
                  <TableRow
                    key={emp.id}
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedEmp(emp)}
                  >
                    <TableCell className="flex items-center gap-3">
                      <Avatar className="h-8 w-8">
                        <AvatarImage
                          src={`https://img.usecurling.com/ppl/thumbnail?gender=${emp.gender}&seed=${emp.avatarSeed}`}
                        />
                        <AvatarFallback>{emp.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="font-medium">{emp.name}</span>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{emp.matricula}</TableCell>
                    <TableCell>{emp.department}</TableCell>
                    <TableCell>{emp.role}</TableCell>
                    <TableCell>
                      <Badge
                        variant={emp.status === 'Ativo' ? 'default' : 'destructive'}
                        className={
                          emp.status === 'Ativo' ? 'bg-emerald-500 hover:bg-emerald-600' : ''
                        }
                      >
                        {emp.status}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEdit(emp)}>
                            <Edit className="mr-2 h-4 w-4" /> Editar
                          </DropdownMenuItem>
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
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir colaborador?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover {empToDelete?.name}? Esta ação não poderá ser desfeita.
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
    </div>
  )
}
