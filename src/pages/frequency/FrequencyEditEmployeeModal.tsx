import { useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useHrStore } from '@/stores/useHrStore'
import { Clock, CalendarX, CheckCircle2 } from 'lucide-react'

interface FrequencyEditEmployeeModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  employeeData: {
    matricula?: string
    nome?: string
    departmentName?: string
    periodoPonto?: string
  } | null
}

export function FrequencyEditEmployeeModal({
  open,
  onOpenChange,
  employeeData,
}: FrequencyEditEmployeeModalProps) {
  const allRecords = useHrStore((state) => state.frequencyRecords)

  const employeeRecords = useMemo(() => {
    if (!employeeData?.matricula) return []
    return allRecords
      .filter((r) => r.matricula === employeeData.matricula)
      .sort((a, b) => {
        const [d1, m1, y1] = (a.dia || '').split('/')
        const [d2, m2, y2] = (b.dia || '').split('/')
        if (!d1 || !d2) return 0
        return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
      })
  }, [allRecords, employeeData])

  const summary = useMemo(() => {
    let diasTrabalhados = 0
    let faltas = 0
    let abonos = 0

    employeeRecords.forEach((r) => {
      const valDias = parseFloat(r.horasTrabalhadasDias?.replace(',', '.') || '0')
      if (!isNaN(valDias)) diasTrabalhados += valDias

      const motivo = (r.motivos || '').toLowerCase()
      if (motivo.includes('abono')) abonos++
      if (motivo.includes('falta')) faltas++
    })

    return { diasTrabalhados, faltas, abonos }
  }, [employeeRecords])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b">
          <DialogTitle className="text-xl">Espelho de Ponto - {employeeData?.nome}</DialogTitle>
          <DialogDescription className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
            <span>
              <strong>Matrícula:</strong> {employeeData?.matricula}
            </span>
            <span>
              <strong>Departamento:</strong> {employeeData?.departmentName}
            </span>
            <span>
              <strong>Período:</strong> {employeeData?.periodoPonto}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto p-6 bg-muted/10">
          <div className="rounded-md border bg-background overflow-hidden mb-6 shadow-sm">
            <Table>
              <TableHeader className="bg-muted/50 sticky top-0 z-10">
                <TableRow>
                  <TableHead className="w-[120px]">Data</TableHead>
                  <TableHead>Entrada 1</TableHead>
                  <TableHead>Saída 1</TableHead>
                  <TableHead>Entrada 2</TableHead>
                  <TableHead>Saída 2</TableHead>
                  <TableHead className="font-bold">Total Horas</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeeRecords.map((r, i) => (
                  <TableRow key={r.id || i} className="hover:bg-muted/50">
                    <TableCell className="font-medium whitespace-nowrap">{r.dia || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">{r.entrada1 || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">{r.saida1 || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">{r.entrada2 || '-'}</TableCell>
                    <TableCell className="text-muted-foreground">{r.saida2 || '-'}</TableCell>
                    <TableCell>
                      {r.horasTrabalhadas && r.horasTrabalhadas !== '-' ? (
                        <span className="font-bold">{r.horasTrabalhadas}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {r.motivos?.toLowerCase().includes('falta') ? (
                        <Badge className="bg-red-100 text-red-800 border-red-200 hover:bg-red-100/80">
                          Falta
                        </Badge>
                      ) : r.motivos?.toLowerCase().includes('abono') ? (
                        <Badge className="bg-orange-100 text-orange-800 border-orange-200 hover:bg-orange-100/80">
                          Abono
                        </Badge>
                      ) : r.motivos ? (
                        <Badge variant="secondary" className="font-normal">
                          {r.motivos}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {employeeRecords.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                      Nenhum registro encontrado para o período.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="shadow-none border-primary/20 bg-primary/5">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-primary/10 p-3 rounded-full">
                  <CheckCircle2 className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">
                    Horas Trabalhadas (dias)
                  </p>
                  <h4 className="text-2xl font-bold text-foreground">
                    {summary.diasTrabalhados.toFixed(2)}
                  </h4>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-none border-destructive/20 bg-destructive/5">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-destructive/10 p-3 rounded-full">
                  <CalendarX className="h-6 w-6 text-destructive" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Faltas</p>
                  <h4 className="text-2xl font-bold text-foreground">{summary.faltas}</h4>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-none border-orange-500/20 bg-orange-500/5">
              <CardContent className="p-4 flex items-center gap-4">
                <div className="bg-orange-500/10 p-3 rounded-full">
                  <Clock className="h-6 w-6 text-orange-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Abonos</p>
                  <h4 className="text-2xl font-bold text-foreground">{summary.abonos}</h4>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
