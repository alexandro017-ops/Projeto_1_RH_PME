import { useMemo } from 'react'
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { useHrStore } from '@/stores/useHrStore'
import { Clock, CalendarX, CheckCircle2, X } from 'lucide-react'
import { VisuallyHidden } from '@radix-ui/react-visually-hidden'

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
        if (!y1 || !y2) return 0
        return new Date(`${y1}-${m1}-${d1}`).getTime() - new Date(`${y2}-${m2}-${d2}`).getTime()
      })
  }, [allRecords, employeeData])

  const summary = useMemo(() => {
    let diasTrabalhados = 0
    let faltas = 0
    let abonos = 0

    employeeRecords.forEach((r) => {
      // Logic Engine: 3-condition validation rule
      // 1. Dia present
      const hasDia = Boolean(r.dia && r.dia !== '-')
      // 2. Batidas filled (checking raw batidas or entry columns as fallback)
      const hasBatidas = Boolean(
        (r.batidas && r.batidas !== '-') || (r.entrada1 && r.entrada1 !== '-'),
      )
      // 3. Horas Trabalhadas (dias) filled/not empty
      const hasHoras = Boolean(r.horasTrabalhadasDias && r.horasTrabalhadasDias !== '-')

      const isWorked = hasDia && hasBatidas && hasHoras

      if (isWorked) {
        // If it's a worked day, we parse the value. Fallback to 1.0 to ensure a count exists.
        const valDias = parseFloat(r.horasTrabalhadasDias?.replace(',', '.') || '0')
        diasTrabalhados += valDias > 0 ? valDias : 1.0
      }

      const motivo = (r.motivos || '').toLowerCase()
      // Only unworked days missing conditions can count as absence/falta if marked
      if (!isWorked && motivo.includes('falta')) faltas++
      if (motivo.includes('abono')) abonos++
    })

    return { diasTrabalhados, faltas, abonos }
  }, [employeeRecords])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-5xl max-h-[90vh] flex flex-col p-0 gap-0 border-0 shadow-2xl rounded-xl overflow-hidden bg-[#f8fafc]">
        <div className="bg-white p-6 pb-5 border-b border-slate-200 shadow-sm relative z-10 flex-shrink-0">
          <VisuallyHidden>
            <DialogTitle>Espelho de Ponto - {employeeData?.nome}</DialogTitle>
            <DialogDescription>Detalhes do colaborador.</DialogDescription>
          </VisuallyHidden>

          <h2 className="text-xl font-semibold text-slate-900 tracking-tight">
            Espelho de Ponto - {employeeData?.nome}
          </h2>
          <div className="mt-2 text-[13px] text-slate-500 flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>
              <strong className="text-slate-700">Matrícula:</strong> {employeeData?.matricula}
            </span>
            <span>
              <strong className="text-slate-700">Departamento:</strong>{' '}
              {employeeData?.departmentName}
            </span>
            <span>
              <strong className="text-slate-700">Período:</strong> {employeeData?.periodoPonto}
            </span>
          </div>

          <button
            onClick={() => onOpenChange(false)}
            className="absolute right-6 top-6 h-8 w-8 inline-flex items-center justify-center rounded-md border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 relative">
          <div className="bg-white rounded-lg border border-slate-200 overflow-hidden shadow-sm">
            <Table className="w-full text-sm">
              <TableHeader className="bg-slate-50 text-slate-500">
                <TableRow className="border-b-slate-200 hover:bg-transparent">
                  <TableHead className="w-[120px] font-medium py-3 px-4">Dia</TableHead>
                  <TableHead className="font-medium py-3 px-4">Entrada 1</TableHead>
                  <TableHead className="font-medium py-3 px-4">Saída 1</TableHead>
                  <TableHead className="font-medium py-3 px-4">Entrada 2</TableHead>
                  <TableHead className="font-medium py-3 px-4">Saída 2</TableHead>
                  <TableHead className="font-bold text-slate-700 py-3 px-4">Total Horas</TableHead>
                  <TableHead className="font-medium py-3 px-4">Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {employeeRecords.map((r, i) => (
                  <TableRow
                    key={r.id || i}
                    className="hover:bg-slate-50 border-b border-slate-100 transition-colors"
                  >
                    <TableCell className="font-medium text-slate-700 py-3 px-4">
                      {r.dia || '-'}
                    </TableCell>
                    <TableCell className="text-slate-500 py-3 px-4">{r.entrada1 || '-'}</TableCell>
                    <TableCell className="text-slate-500 py-3 px-4">{r.saida1 || '-'}</TableCell>
                    <TableCell className="text-slate-500 py-3 px-4">{r.entrada2 || '-'}</TableCell>
                    <TableCell className="text-slate-500 py-3 px-4">{r.saida2 || '-'}</TableCell>
                    <TableCell className="py-3 px-4">
                      {r.horasTrabalhadas && r.horasTrabalhadas !== '-' ? (
                        <span className="font-bold text-slate-800">{r.horasTrabalhadas}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                    <TableCell className="py-3 px-4">
                      {r.motivos ? (
                        <span className="text-slate-500 text-xs bg-slate-100 px-2 py-1 rounded">
                          {r.motivos}
                        </span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {employeeRecords.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-24 text-center text-slate-400">
                      Nenhum registro encontrado para o período.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>

        <div className="bg-white p-6 border-t border-slate-200 flex-shrink-0">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="rounded-lg border border-indigo-100 bg-indigo-50/50 p-5 flex items-center gap-4 transition-all hover:shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-slate-500 uppercase tracking-wide">
                  Horas Trabalhadas (dias)
                </p>
                <h4 className="text-2xl font-bold text-slate-900 mt-0.5 tracking-tight">
                  {summary.diasTrabalhados.toFixed(2)}
                </h4>
              </div>
            </div>

            <div className="rounded-lg border border-red-100 bg-red-50/50 p-5 flex items-center gap-4 transition-all hover:shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
                <CalendarX className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-slate-500 uppercase tracking-wide">
                  Faltas
                </p>
                <h4 className="text-2xl font-bold text-slate-900 mt-0.5 tracking-tight">
                  {summary.faltas}
                </h4>
              </div>
            </div>

            <div className="rounded-lg border border-orange-100 bg-orange-50/50 p-5 flex items-center gap-4 transition-all hover:shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-[13px] font-medium text-slate-500 uppercase tracking-wide">
                  Abonos
                </p>
                <h4 className="text-2xl font-bold text-slate-900 mt-0.5 tracking-tight">
                  {summary.abonos}
                </h4>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
