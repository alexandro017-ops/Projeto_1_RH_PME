import { useState } from 'react'
import { CalendarOff, FileDown, PlusCircle, UploadCloud } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import useHrStore from '@/stores/useHrStore'
import { AbsenceFormModal } from './absences/AbsenceFormModal'
import { AbsenceImportModal } from './absences/AbsenceImportModal'

export default function Absences() {
  const { absences, employees } = useHrStore()
  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)

  const getEmployeeName = (id: string) => employees.find((e) => e.id === id)?.name || 'Desconhecido'

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Ausências e Férias</h1>
          <p className="text-muted-foreground">Registre e aprove faltas, atestados e férias.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Lançamentos
          </Button>
          <Button onClick={() => setFormOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Registrar Ausência
          </Button>
        </div>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Colaborador</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ação</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {absences.map((abs) => (
                <TableRow key={abs.id}>
                  <TableCell className="font-medium">{getEmployeeName(abs.employeeId)}</TableCell>
                  <TableCell>
                    {new Date(abs.startDate).toLocaleDateString('pt-BR')} -{' '}
                    {new Date(abs.endDate).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>{abs.reason}</TableCell>
                  <TableCell>
                    <Badge
                      variant="outline"
                      className={
                        abs.status === 'Aprovado'
                          ? 'border-emerald-500 text-emerald-600'
                          : abs.status === 'Rejeitado'
                            ? 'border-destructive text-destructive'
                            : 'border-amber-500 text-amber-600'
                      }
                    >
                      {abs.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                      <FileDown className="h-4 w-4" />
                      <span className="sr-only">Comprovante</span>
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {absences.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-24 text-center text-muted-foreground flex items-center justify-center flex-col"
                  >
                    <CalendarOff className="h-8 w-8 mb-2 opacity-20" />
                    Nenhuma ausência registrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <AbsenceFormModal open={formOpen} onOpenChange={setFormOpen} />
      <AbsenceImportModal open={importOpen} onOpenChange={setImportOpen} />
    </div>
  )
}
