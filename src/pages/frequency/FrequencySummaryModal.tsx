import { useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useHrStore } from '@/stores/useHrStore'
import { Clock, Users } from 'lucide-react'

interface FrequencySummaryModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function FrequencySummaryModal({ open, onOpenChange }: FrequencySummaryModalProps) {
  const records = useHrStore((state) => state.frequencyRecords)

  const summary = useMemo(() => {
    const adminRecords = records.filter(
      (r) => r.departmentName === 'Administração de Pessoal' || r.departamento === '14401001',
    )

    let totalHorasDias = 0
    const uniqueEmployees = new Set()

    adminRecords.forEach((record) => {
      const dias = parseFloat(record.horasTrabalhadasDias || '0')
      if (!isNaN(dias)) {
        totalHorasDias += dias
      }
      if (record.matricula) {
        uniqueEmployees.add(record.matricula)
      }
    })

    return {
      totalHorasDias,
      uniqueEmployeesCount: uniqueEmployees.size,
    }
  }, [records])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Resumo - Administração de Pessoal</DialogTitle>
          <DialogDescription>
            Totalização de horas trabalhadas em dias para o departamento administrativo.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-primary flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Horas Trabalhadas (dias)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-bold text-primary">{summary.totalHorasDias}</div>
              <p className="text-xs text-muted-foreground mt-1">
                Dias de trabalho acumulados no período.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-muted/50 border-border/50">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Users className="h-4 w-4" />
                Colaboradores Envolvidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">
                {summary.uniqueEmployeesCount}
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Profissionais processados para este departamento.
              </p>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  )
}
