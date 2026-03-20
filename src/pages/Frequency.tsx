import { useState } from 'react'
import { CalendarOff, PlusCircle, UploadCloud, Search, Edit2, Trash2, List } from 'lucide-react'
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'
import { FrequencyFormModal } from './frequency/FrequencyFormModal'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyRecord } from '@/lib/types'

export default function Frequency() {
  const { frequencies, employees, deleteFrequency } = useHrStore()
  const { toast } = useToast()

  const [formOpen, setFormOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [editFreq, setEditFreq] = useState<FrequencyRecord | null>(null)
  const [viewDatesFreq, setViewDatesFreq] = useState<FrequencyRecord | null>(null)

  const getEmployeeName = (id: string) => employees.find((e) => e.id === id)?.name || 'Desconhecido'

  const filtered = frequencies.filter(
    (f) =>
      getEmployeeName(f.employeeId).toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.reason.toLowerCase().includes(searchTerm.toLowerCase()),
  )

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
    }
  }

  const handleOpenForm = () => {
    setEditFreq(null)
    setFormOpen(true)
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Lançamento de Frequência</h1>
          <p className="text-muted-foreground">
            Registre faltas, atestados, férias e importe espelhos de ponto.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={() => setImportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Ponto
          </Button>
          <Button onClick={handleOpenForm}>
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
                <TableHead className="text-right pr-6">Ações</TableHead>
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
                  <TableCell className="text-right pr-4">
                    <div className="flex justify-end gap-1">
                      {freq.workedDates && freq.workedDates.length > 0 && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-blue-600 hover:text-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50"
                          onClick={() => setViewDatesFreq(freq)}
                          title="Detalhamento de Dias"
                        >
                          <List className="h-4 w-4" />
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(freq)}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(freq.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell
                    colSpan={6}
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

      <FrequencyFormModal
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o)
          if (!o) setEditFreq(null)
        }}
        initialData={editFreq}
      />
      <FrequencyImportModal open={importOpen} onOpenChange={setImportOpen} />

      <Dialog open={!!viewDatesFreq} onOpenChange={(o) => !o && setViewDatesFreq(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Dias Trabalhados Mapeados</DialogTitle>
            <DialogDescription>
              {viewDatesFreq && getEmployeeName(viewDatesFreq.employeeId)}
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-64 overflow-y-auto mt-2">
            <div className="flex flex-wrap gap-2 p-1">
              {viewDatesFreq?.workedDates?.map((d, i) => (
                <Badge variant="secondary" key={i} className="font-mono text-sm">
                  {d}
                </Badge>
              ))}
            </div>
            {viewDatesFreq?.workedDates?.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-4">
                Nenhum dia detalhado encontrado neste registro.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
