import { useState, useEffect } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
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
import { CustomerRule } from '@/lib/types'

const BOOLEAN_FIELDS = [
  'REGRA HORAS EXTRAS',
  'RELATÓRIO DE CATRACA',
  'PERICULOSIDADE',
  'INSALUBRIDADE',
  'PRODUTIVIDADE',
  'PREMIAÇÃO',
  'VISITAÇÃO',
  'HORAS PRONTIDÃO',
  'HORAS SOBREAVIS',
  'PRESENTEÍSMO',
  'AJUDA DE CUSTO',
  'PLANO DE SAÚDE - TITULAR',
  'PLANO DE SAÚDE - DEPENDENTE',
  'PLANO ODONTO - TITULAR',
  'PLANO ODONTO - DEPENDENTE',
  'DEVOLUÇÃO - VT',
  'REEMBOLSO - VT',
  'DEVOLUÇÃO - VR',
  'REEMBOLSO - VR',
  'EMPRÉSTIMOS',
]

const PERCENTAGE_FIELDS = [
  'HORAS EXTRAS',
  'HORAS EXTRAS - 1',
  'HORAS EXTRAS - 2',
  'HORAS EXTRAS - 3',
  'HORAS EXTRAS - 4',
  'HORAS EXTRAS - 5',
  'ADICIONAL NOTURNO',
  'NONA HORA',
  'DESC VT - %',
  'FRETADO - %',
]

const PERCENT_OPTIONS = [
  '50%',
  '60%',
  '70%',
  '80%',
  '90%',
  '100%',
  '110%',
  '120%',
  '150%',
  '20%',
  '30%',
  '40%',
  '6%',
]

export function CustomerRuleModal({
  open,
  onOpenChange,
  row,
  columns,
  onSave,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  row: CustomerRule | null
  columns: string[]
  onSave: (updatedRow: CustomerRule) => void
}) {
  const [formData, setFormData] = useState<CustomerRule>({})

  useEffect(() => {
    if (open && row) setFormData(row)
  }, [open, row])

  const handleChange = (key: string, value: string) => {
    setFormData((prev) => ({ ...prev, [key]: value }))
  }

  if (!row) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Editar Particularidade: {formData['NOME'] || 'Cliente'}</DialogTitle>
        </DialogHeader>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-4 py-4">
          {columns.map((key) => {
            if (key === 'Nº DEPARTAMENTO' || key === 'NOME') {
              return (
                <div key={key} className="space-y-1 col-span-2 md:col-span-2 lg:col-span-2">
                  <Label className="text-xs">{key}</Label>
                  <Input
                    value={formData[key] || ''}
                    onChange={(e) => handleChange(key, e.target.value)}
                    className="h-8"
                  />
                </div>
              )
            }
            if (key === 'REGRA FRETADO') {
              return (
                <div key={key} className="space-y-1">
                  <Label className="text-xs truncate" title={key}>
                    {key}
                  </Label>
                  <Select
                    value={formData[key] || 'Nenhum'}
                    onValueChange={(v) => handleChange(key, v)}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Percentual">Percentual (%)</SelectItem>
                      <SelectItem value="Valor">Valor Fixo (R$)</SelectItem>
                      <SelectItem value="Nenhum">Nenhum</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )
            }
            if (BOOLEAN_FIELDS.includes(key)) {
              return (
                <div key={key} className="space-y-1">
                  <Label className="text-xs truncate" title={key}>
                    {key}
                  </Label>
                  <Select
                    value={formData[key] || 'NÃO'}
                    onValueChange={(v) => handleChange(key, v)}
                  >
                    <SelectTrigger className="h-8">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="SIM">SIM</SelectItem>
                      <SelectItem value="NÃO">NÃO</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )
            }
            if (PERCENTAGE_FIELDS.includes(key)) {
              return (
                <div key={key} className="space-y-1">
                  <Label className="text-xs truncate" title={key}>
                    {key}
                  </Label>
                  <Select value={formData[key] || ''} onValueChange={(v) => handleChange(key, v)}>
                    <SelectTrigger className="h-8">
                      <SelectValue placeholder="-" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="-">Nenhum</SelectItem>
                      {PERCENT_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt}>
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )
            }
            return (
              <div key={key} className="space-y-1">
                <Label className="text-xs truncate" title={key}>
                  {key}
                </Label>
                <Input
                  value={formData[key] || ''}
                  onChange={(e) => handleChange(key, e.target.value)}
                  className="h-8"
                  placeholder="-"
                />
              </div>
            )
          })}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={() => onSave(formData)}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
