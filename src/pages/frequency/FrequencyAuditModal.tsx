import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { FrequencyRecord } from '@/lib/types'
import { cn } from '@/lib/utils'

export function FrequencyAuditModal({
  open,
  onOpenChange,
  record,
  employeeName,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  record: FrequencyRecord | null
  employeeName: string
}) {
  if (!record) return null

  const start = new Date(record.startDate + 'T00:00:00')
  const end = new Date(record.endDate + 'T00:00:00')
  const dates: Date[] = []

  if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && start <= end) {
    const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
    if (diffDays <= 60) {
      let curr = new Date(start)
      while (curr <= end) {
        dates.push(new Date(curr))
        curr.setDate(curr.getDate() + 1)
      }
    }
  }

  const getStatus = (d: Date) => {
    const iso = d.toISOString().split('T')[0]
    if (record.workedDates?.includes(iso)) return 'Trabalhado'
    if (record.absenceDates?.includes(iso)) return 'Falta'
    if (record.medicalCertificateDates?.includes(iso)) return 'Atestado'
    if (record.abonoDates?.includes(iso)) return 'Abono'
    return 'Folga / DSR'
  }

  const formatDtStr = (d: Date) => d.toLocaleDateString('pt-BR')

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 shrink-0">
          <DialogTitle>Auditoria de Frequência</DialogTitle>
          <DialogDescription>
            Mapeamento diário utilizado para o cálculo de {employeeName} no período de{' '}
            {formatDtStr(start)} a {formatDtStr(end)}.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-auto border-t">
          <Table>
            <TableHeader className="bg-muted/50 sticky top-0 z-10 shadow-sm">
              <TableRow>
                <TableHead className="w-32 px-6">Data</TableHead>
                <TableHead className="w-32">Dia da Semana</TableHead>
                <TableHead>Status Mapeado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {dates.length > 0 ? (
                dates.map((d, i) => {
                  const status = getStatus(d)
                  return (
                    <TableRow key={i}>
                      <TableCell className="font-medium px-6">{formatDtStr(d)}</TableCell>
                      <TableCell className="capitalize text-muted-foreground">
                        {d.toLocaleDateString('pt-BR', { weekday: 'long' })}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn(
                            'font-medium text-[11px]',
                            status === 'Trabalhado' &&
                              'border-emerald-200 bg-emerald-50 text-emerald-700',
                            status === 'Falta' &&
                              'border-destructive/30 bg-destructive/10 text-destructive',
                            status === 'Atestado' && 'border-amber-200 bg-amber-50 text-amber-700',
                            status === 'Abono' && 'border-blue-200 bg-blue-50 text-blue-700',
                            status === 'Folga / DSR' &&
                              'border-muted-foreground/20 bg-muted/50 text-muted-foreground',
                          )}
                        >
                          {status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  )
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                    Período inválido ou muito longo (máximo suportado para exibição: 60 dias).
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </DialogContent>
    </Dialog>
  )
}
