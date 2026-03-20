import { useState, useEffect, useMemo } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import useHrStore from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'
import { FrequencyRecord, DailyFrequencyRecord } from '@/lib/types'
import { cn, formatWorkedTime } from '@/lib/utils'

const DailyRow = ({
  dr,
  onChange,
}: {
  dr: DailyFrequencyRecord
  onChange: (id: string, field: string, val: string) => void
}) => {
  const [local, setLocal] = useState(dr)
  const [focusedField, setFocusedField] = useState<string | null>(null)

  useEffect(() => {
    setLocal(dr)
  }, [dr])

  const dParts = dr.date.split('-')
  const dObj = new Date(Number(dParts[0]), Number(dParts[1]) - 1, Number(dParts[2]))
  const isWeekend = dObj.getDay() === 0 || dObj.getDay() === 6

  const handleMotivoChange = (val: string) => {
    let newTrab = local.horasTrabalhadas
    let newBat = local.batidas
    let changed = false

    const lower = val.toLowerCase()
    const isAbsence =
      lower.includes('falta') ||
      lower.includes('atestado') ||
      lower.includes('médico') ||
      lower.includes('medico') ||
      lower.includes('abono')
    const w = parseFloat(local.horasTrabalhadas.replace(',', '.') || '0')

    // Prioritize updating worked days to 0 exactly when absence is typed
    if (isAbsence && w > 0) {
      newTrab = '0'
      newBat = ''
      changed = true
    }

    setLocal((prev) => ({
      ...prev,
      motivos: val,
      horasTrabalhadas: changed ? newTrab : prev.horasTrabalhadas,
      batidas: changed ? newBat : prev.batidas,
    }))

    onChange(dr.id, 'motivos', val)
    if (changed) {
      onChange(dr.id, 'horasTrabalhadas', newTrab)
      onChange(dr.id, 'batidas', newBat)
    }
  }

  return (
    <TableRow className={isWeekend ? 'bg-muted/30' : 'hover:bg-muted/10 transition-colors'}>
      <TableCell className="py-1.5 font-medium text-xs whitespace-nowrap border-r border-border/50">
        {dObj.toLocaleDateString('pt-BR')}
      </TableCell>
      <TableCell className="py-1.5 text-xs text-muted-foreground capitalize border-r border-border/50">
        {dObj.toLocaleDateString('pt-BR', { weekday: 'short' })}
      </TableCell>
      <TableCell className="p-0 border-r border-border/50">
        <Input
          className="h-8 text-xs rounded-none border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-2"
          value={local.batidas}
          onChange={(e) => {
            setLocal({ ...local, batidas: e.target.value })
            onChange(dr.id, 'batidas', e.target.value)
          }}
          placeholder={isWeekend ? 'Ex: 09:00 | 18:00' : ''}
        />
      </TableCell>
      <TableCell className="p-0 border-r border-border/50">
        <Input
          className="h-8 text-xs rounded-none border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-2 text-center"
          value={local.horasExtras}
          onChange={(e) => {
            setLocal({ ...local, horasExtras: e.target.value })
            onChange(dr.id, 'horasExtras', e.target.value)
          }}
          placeholder="00:00"
        />
      </TableCell>
      <TableCell className="p-0 border-r border-border/50">
        <Input
          className={cn(
            'h-8 text-xs rounded-none border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-2 text-center font-bold',
            parseFloat(local.horasTrabalhadas.replace(',', '.') || '0') > 0
              ? 'text-emerald-600'
              : 'text-slate-600',
          )}
          value={
            focusedField === 'horasTrabalhadas'
              ? local.horasTrabalhadas
              : formatWorkedTime(local.horasTrabalhadas)
          }
          onFocus={() => setFocusedField('horasTrabalhadas')}
          onBlur={() => setFocusedField(null)}
          onChange={(e) => {
            setLocal({ ...local, horasTrabalhadas: e.target.value })
            onChange(dr.id, 'horasTrabalhadas', e.target.value)
          }}
          type="text"
        />
      </TableCell>
      <TableCell className="p-0">
        <Input
          className="h-8 text-xs rounded-none border-transparent hover:border-input focus:border-input focus:bg-background shadow-none px-2"
          value={local.motivos}
          onChange={(e) => handleMotivoChange(e.target.value)}
          placeholder={!isWeekend ? 'Ex: Atestado, Faltas...' : ''}
        />
      </TableCell>
    </TableRow>
  )
}

export function FrequencyFormModal({
  open,
  onOpenChange,
  initialData,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  initialData?: FrequencyRecord | null
}) {
  const { addFrequency, updateFrequency, employees, customerRules } = useHrStore()
  const { toast } = useToast()

  const [employeeId, setEmployeeId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [dailyRecords, setDailyRecords] = useState<DailyFrequencyRecord[]>([])

  const formatYMD = (d: Date) => {
    const y = d.getFullYear()
    const m = String(d.getMonth() + 1).padStart(2, '0')
    const day = String(d.getDate()).padStart(2, '0')
    return `${y}-${m}-${day}`
  }

  const getAutoDates = (empId: string) => {
    const emp = employees.find((e) => e.id === empId)
    const rule = customerRules.find(
      (r) => r['Nº DEPARTAMENTO'] === emp?.deptCode || r['NOME'] === emp?.department,
    )

    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()

    let sDate: Date
    let eDate: Date

    if (rule?.periodoPontoInicio && rule?.periodoPontoFim) {
      if (now.getDate() <= rule.periodoPontoFim) {
        sDate = new Date(year, month - 1, rule.periodoPontoInicio)
        eDate = new Date(year, month, rule.periodoPontoFim)
      } else {
        sDate = new Date(year, month, rule.periodoPontoInicio)
        eDate = new Date(year, month + 1, rule.periodoPontoFim)
      }
    } else {
      sDate = new Date(year, month, 1)
      const lastDayOfMonth = new Date(year, month + 1, 0).getDate()
      eDate = new Date(year, month, Math.min(30, lastDayOfMonth))
    }

    return {
      startStr: formatYMD(sDate),
      endStr: formatYMD(eDate),
    }
  }

  const generateDays = (sStr: string, eStr: string) => {
    const sParts = sStr.split('-')
    const eParts = eStr.split('-')
    if (sParts.length !== 3 || eParts.length !== 3) return

    const s = new Date(Number(sParts[0]), Number(sParts[1]) - 1, Number(sParts[2]))
    const e = new Date(Number(eParts[0]), Number(eParts[1]) - 1, Number(eParts[2]))

    const newRecords: DailyFrequencyRecord[] = []
    let curr = new Date(s)
    let idCounter = 1

    // Convert existing records to a lookup map to preserve them and avoid overwriting imported data
    const existingMap = new Map(dailyRecords.map((dr) => [dr.date, dr]))

    while (curr <= e && newRecords.length < 65) {
      const dateStr = formatYMD(curr)
      const existing = existingMap.get(dateStr)

      if (existing) {
        newRecords.push(existing)
      } else {
        const isWeekend = curr.getDay() === 0 || curr.getDay() === 6
        newRecords.push({
          id: `gen-${idCounter++}`,
          date: dateStr,
          batidas: isWeekend ? '' : '09:00 | 18:00',
          horasExtras: '00:00',
          horasTrabalhadas: isWeekend ? '0' : '1',
          motivos: isWeekend ? 'Folga / DSR' : '',
        })
      }
      curr.setDate(curr.getDate() + 1)
    }
    setDailyRecords(newRecords)
  }

  useEffect(() => {
    if (open) {
      if (initialData) {
        setEmployeeId(initialData.employeeId)
        setStartDate(initialData.startDate)
        setEndDate(initialData.endDate)

        if (initialData.dailyRecords?.length) {
          setDailyRecords(initialData.dailyRecords)
        } else {
          const sParts = initialData.startDate.split('-')
          const eParts = initialData.endDate.split('-')
          const s = new Date(Number(sParts[0]), Number(sParts[1]) - 1, Number(sParts[2]))
          const e = new Date(Number(eParts[0]), Number(eParts[1]) - 1, Number(eParts[2]))

          const newRecords: DailyFrequencyRecord[] = []
          let curr = new Date(s)
          let idCounter = 1
          while (curr <= e && newRecords.length < 65) {
            const dateStr = formatYMD(curr)
            let motiv = ''
            let trab = '0'

            if (initialData.absenceDates?.includes(dateStr)) motiv = 'Falta'
            else if (initialData.medicalCertificateDates?.includes(dateStr))
              motiv = 'Atestado Médico'
            else if (initialData.abonoDates?.includes(dateStr)) motiv = 'Abono'
            else if (initialData.workedDates?.includes(dateStr)) trab = '1'
            else motiv = 'Folga / DSR'

            newRecords.push({
              id: `leg-${idCounter++}`,
              date: dateStr,
              batidas: trab === '1' ? '09:00 | 18:00' : '',
              horasExtras: '00:00',
              horasTrabalhadas: trab,
              motivos: motiv,
            })
            curr.setDate(curr.getDate() + 1)
          }
          setDailyRecords(newRecords)
        }
      } else {
        setEmployeeId('')
        setStartDate('')
        setEndDate('')
        setDailyRecords([])
      }
    }
  }, [open, initialData])

  useEffect(() => {
    if (open && !initialData && employeeId) {
      const { startStr, endStr } = getAutoDates(employeeId)
      setStartDate(startStr)
      setEndDate(endStr)

      const sParts = startStr.split('-')
      const eParts = endStr.split('-')
      const s = new Date(Number(sParts[0]), Number(sParts[1]) - 1, Number(sParts[2]))
      const e = new Date(Number(eParts[0]), Number(eParts[1]) - 1, Number(eParts[2]))

      const newRecords: DailyFrequencyRecord[] = []
      let curr = new Date(s)
      let idCounter = 1
      while (curr <= e && newRecords.length < 65) {
        const isWeekend = curr.getDay() === 0 || curr.getDay() === 6
        newRecords.push({
          id: `gen-init-${idCounter++}`,
          date: formatYMD(curr),
          batidas: isWeekend ? '' : '09:00 | 18:00',
          horasExtras: '00:00',
          horasTrabalhadas: isWeekend ? '0' : '1',
          motivos: isWeekend ? 'Folga / DSR' : '',
        })
        curr.setDate(curr.getDate() + 1)
      }
      setDailyRecords(newRecords)
    }
  }, [employeeId, open, initialData, customerRules])

  const handleDailyChange = (id: string, field: string, val: string) => {
    setDailyRecords((prev) => prev.map((r) => (r.id === id ? { ...r, [field]: val } : r)))
  }

  // Real-time synchronization of footer values with Dual Layer Validation (Value + Clock-ins = literal count)
  const summary = useMemo(() => {
    let worked = 0,
      absences = 0,
      medical = 0,
      abonos = 0
    dailyRecords.forEach((dr) => {
      const w = parseFloat(dr.horasTrabalhadas.replace(',', '.') || '0')
      const hasBatidas = dr.batidas && dr.batidas.trim().length > 0

      if (w > 0 && hasBatidas) worked += 1

      const m = (dr.motivos || '').toLowerCase()
      if (m.includes('falta')) absences++
      if (m.includes('atestado') || m.includes('médico') || m.includes('medico')) medical++
      if (m.includes('abono')) abonos++
    })
    return { worked, absences, medical, abonos }
  }, [dailyRecords])

  const handleSave = () => {
    if (!employeeId || !startDate || !endDate) {
      return toast({
        title: 'Erro',
        description: 'Preencha todos os campos obrigatórios.',
        variant: 'destructive',
      })
    }

    const workedDates: string[] = []
    const absenceDates: string[] = []
    const medicalCertificateDates: string[] = []
    const abonoDates: string[] = []

    dailyRecords.forEach((dr) => {
      const t = parseFloat(dr.horasTrabalhadas.replace(',', '.') || '0')
      const hasBatidas = dr.batidas && dr.batidas.trim().length > 0

      if (t > 0 && hasBatidas) workedDates.push(dr.date)

      const m = (dr.motivos || '').toLowerCase()
      if (m.includes('falta')) absenceDates.push(dr.date)
      if (m.includes('atestado') || m.includes('médico') || m.includes('medico'))
        medicalCertificateDates.push(dr.date)
      if (m.includes('abono')) abonoDates.push(dr.date)
    })

    const emp = employees.find((e) => e.id === employeeId)
    const payload = {
      employeeId,
      matricula: emp?.matricula,
      departmentCode: emp?.deptCode,
      departmentName: emp?.department,
      startDate,
      endDate,
      reason: 'Trabalho Regular (Detalhado)',
      daysWorked: Math.round(summary.worked),
      dailyRecords,
      workedDates,
      absenceDates,
      medicalCertificateDates,
      abonoDates,
    }

    if (initialData) {
      updateFrequency(initialData.id, payload)
      toast({ title: 'Sucesso', description: 'Registro detalhado atualizado.' })
    } else {
      addFrequency(payload)
      toast({ title: 'Sucesso', description: 'Registro detalhado inserido.' })
    }
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-4 shrink-0 border-b">
          <DialogTitle>Edição Detalhada de Frequência</DialogTitle>
          <DialogDescription>
            Insira os registros diários (Batidas, Extras, Faltas) para auditoria e precisão no
            cálculo. O período é preenchido dinamicamente via Regra do Cliente.
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col p-6 pt-4 gap-4">
          <div className="flex gap-4 shrink-0 flex-wrap">
            <div className="flex-1 min-w-[250px] space-y-2">
              <Label>Colaborador</Label>
              <Select value={employeeId} onValueChange={setEmployeeId} disabled={!!initialData}>
                <SelectTrigger>
                  <SelectValue placeholder="Selecione o colaborador..." />
                </SelectTrigger>
                <SelectContent>
                  {employees.map((e) => (
                    <SelectItem key={e.id} value={e.id}>
                      {e.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="w-40 space-y-2">
              <Label>Início do Período</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="w-40 space-y-2">
              <Label>Fim do Período</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="flex items-end">
              <Button
                variant="secondary"
                onClick={() => generateDays(startDate, endDate)}
                title="Recriar a tabela preservando os dados já importados/inseridos"
              >
                Gerar Dias
              </Button>
            </div>
          </div>

          <div className="flex-1 min-h-0 border rounded-md overflow-hidden bg-background shadow-sm flex flex-col relative">
            <div className="overflow-auto flex-1">
              <Table className="relative min-w-full">
                <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10 shadow-sm">
                  <TableRow>
                    <TableHead className="w-24">Data</TableHead>
                    <TableHead className="w-16">Dia</TableHead>
                    <TableHead>Batidas</TableHead>
                    <TableHead className="w-24 text-center">Horas Extr</TableHead>
                    <TableHead className="w-28 text-center">
                      <TooltipProvider delayDuration={300}>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="cursor-help border-b border-dashed border-muted-foreground/50 pb-0.5">
                              Qtd / Horas
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Quantidade de Dias (ex: 1) ou Duração (ex: 06:00h)</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </TableHead>
                    <TableHead>Motivo(s)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailyRecords.map((dr) => (
                    <DailyRow key={dr.id} dr={dr} onChange={handleDailyChange} />
                  ))}
                  {dailyRecords.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                        Selecione um colaborador e clique em "Gerar Dias"
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-muted/50 p-4 rounded-lg border shrink-0">
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-1">Dias Trabalhados</p>
              <p className="text-3xl font-bold text-emerald-600">{summary.worked}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-1">Faltas</p>
              <p className="text-3xl font-bold text-destructive">{summary.absences}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-1">Atestados / Méd.</p>
              <p className="text-3xl font-bold text-amber-500">{summary.medical}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-semibold mb-1">Abonos</p>
              <p className="text-3xl font-bold text-blue-600">{summary.abonos}</p>
            </div>
          </div>
        </div>

        <DialogFooter className="p-6 pt-0 shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Lançamento Detalhado</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
