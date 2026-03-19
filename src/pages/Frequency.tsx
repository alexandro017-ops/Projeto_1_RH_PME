import { useState } from 'react'
import { CalendarOff, PlusCircle, UploadCloud, Search } from 'lucide-react'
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
import { Input } from '@/components/ui/input'
import useHrStore from '@/stores/useHrStore'
import { FrequencyFormModal } from './frequency/FrequencyFormModal'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'

export default function Frequency() {
  const { frequencies, employees } = useHrStore()
  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  const getEmployeeName = (id: string) => employees.find((e) => e.id === id)?.name || 'Desconhecido'

  const filtered = frequencies.filter(
    (f) =>
      getEmployeeName(f.employeeId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.reason.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lançamento de Frequência</h1>
          <p className="text-muted-foreground">
            Registre faltas, atestados, férias e os dias trabalhados.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Lançamentos
          </Button>
          <Button onClick={() => setFormOpen(true)}>
            <PlusCircle className="mr-2 h-4 w-4" /> Novo Lançamento
          </Button>
        </div>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por colaborador ou motivo..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative min-w-full">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
              <TableRow>
                <TableHead>Colaborador</TableHead>
                <TableHead>Período</TableHead>
                <TableHead>Motivo</TableHead>
                <TableHead className="text-center">Dias Trabalhados</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((freq) => (
                <TableRow key={freq.id} className="hover:bg-muted/30">
                  <TableCell className="font-medium">{getEmployeeName(freq.employeeId)}</TableCell>
                  <TableCell>
                    {new Date(freq.startDate).toLocaleDateString('pt-BR')} -{' '}
                    {new Date(freq.endDate).toLocaleDateString('pt-BR')}
                  </TableCell>
                  <TableCell>{freq.reason}</TableCell>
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
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="h-32 text-center text-muted-foreground flex flex-col items-center justify-center w-full absolute inset-x-0"
                  >
                    <CalendarOff className="h-8 w-8 mb-2 opacity-20" />
                    Nenhuma frequência registrada.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FrequencyFormModal open={formOpen} onOpenChange={setFormOpen} />
      <FrequencyImportModal open={importOpen} onOpenChange={setImportOpen} />
    </div>
  )
}
