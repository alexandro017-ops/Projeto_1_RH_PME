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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Switch } from '@/components/ui/switch'
import { CustomerRule } from '@/lib/types'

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
  const [formData, setFormData] = useState<Partial<CustomerRule>>({})

  useEffect(() => {
    if (open && row) setFormData(row)
  }, [open, row])

  const handleChange = (key: string, value: any) =>
    setFormData((prev) => ({ ...prev, [key]: value }))

  if (!row) return null

  // Ensure current month days for max validation
  const currentMonthDays = new Date(
    new Date().getFullYear(),
    new Date().getMonth() + 1,
    0,
  ).getDate()

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[85vh] overflow-hidden flex flex-col p-0">
        <DialogHeader className="p-6 pb-2 shrink-0">
          <DialogTitle>Particularidade: {formData['NOME'] || 'Cliente'}</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="geral" className="flex-1 flex flex-col min-h-0">
          <div className="px-6 border-b shrink-0">
            <TabsList className="w-full justify-start h-auto p-0 bg-transparent gap-6">
              <TabsTrigger
                value="geral"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none px-0 py-2"
              >
                Configurações Gerais
              </TabsTrigger>
              <TabsTrigger
                value="beneficios"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none px-0 py-2"
              >
                Benefícios e Descontos
              </TabsTrigger>
              <TabsTrigger
                value="legado"
                className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 border-primary rounded-none px-0 py-2"
              >
                Matriz de Regras (Legado)
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="geral" className="p-6 flex-1 overflow-y-auto m-0">
            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>Nº Departamento</Label>
                <Input
                  value={formData['Nº DEPARTAMENTO'] || ''}
                  onChange={(e) => handleChange('Nº DEPARTAMENTO', e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Nome do Cliente / Departamento</Label>
                <Input
                  value={formData['NOME'] || ''}
                  onChange={(e) => handleChange('NOME', e.target.value)}
                />
              </div>
              <div className="space-y-2 col-span-2 mt-4">
                <h4 className="font-medium text-sm mb-2 border-b pb-1">
                  Período de Ponto (Lançamento de Frequência)
                </h4>
              </div>
              <div className="space-y-2">
                <Label>Dia Início</Label>
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.periodoPontoInicio || ''}
                  onChange={(e) => handleChange('periodoPontoInicio', Number(e.target.value))}
                />
              </div>
              <div className="space-y-2">
                <Label>Dia Fim</Label>
                <Input
                  type="number"
                  min="1"
                  max="31"
                  value={formData.periodoPontoFim || ''}
                  onChange={(e) => handleChange('periodoPontoFim', Number(e.target.value))}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="beneficios" className="p-6 flex-1 overflow-y-auto m-0 space-y-6">
            <div className="space-y-4">
              <h4 className="font-medium text-sm border-b pb-1">Tabelas do Plano de Saúde</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Tabela Padrão (Referência)</Label>
                  <Input
                    value={formData.planoSaudeTabela || ''}
                    onChange={(e) => handleChange('planoSaudeTabela', e.target.value)}
                    placeholder="Ex: SulAmérica Exato"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Tipo de Desconto Padrão</Label>
                  <Select
                    value={formData.planoSaudeTipoDesconto || 'Valor Fixo'}
                    onValueChange={(v) => handleChange('planoSaudeTipoDesconto', v)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Valor Fixo">Valor Fixo</SelectItem>
                      <SelectItem value="Percentual">Percentual (%)</SelectItem>
                      <SelectItem value="Percentual do Salário">Percentual do Salário</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-sm border-b pb-1 flex justify-between items-center">
                Padrões de Vale Refeição (VR)
                <div className="flex items-center gap-2 font-normal">
                  <Switch
                    checked={formData.vrAtivo ?? true}
                    onCheckedChange={(v) => handleChange('vrAtivo', v)}
                  />
                  <Label className="text-xs">Ativar VR Padrão</Label>
                </div>
              </h4>

              {formData.vrAtivo !== false && (
                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/20 rounded-lg border">
                  <div className="space-y-2">
                    <Label>Tipo de Lançamento</Label>
                    <Select
                      value={formData.vrTipo || 'Diário'}
                      onValueChange={(v) => handleChange('vrTipo', v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Diário">Valor Diário</SelectItem>
                        <SelectItem value="Mensal">Valor Mensal Fixo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.vrTipo === 'Mensal' ? (
                    <div className="space-y-2">
                      <Label>Valor Mensal (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.vrValorMensal || ''}
                        onChange={(e) => handleChange('vrValorMensal', Number(e.target.value))}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <Label>Valor Diário (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.vrValorDiario || ''}
                          onChange={(e) => handleChange('vrValorDiario', Number(e.target.value))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Qtd. de Dias (Máx {currentMonthDays})</Label>
                        <Input
                          type="number"
                          min="0"
                          max={currentMonthDays}
                          value={formData.vrDias || ''}
                          onChange={(e) =>
                            handleChange(
                              'vrDias',
                              Math.min(Number(e.target.value), currentMonthDays),
                            )
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h4 className="font-medium text-sm border-b pb-1 flex justify-between items-center">
                Padrões de Vale Transporte (VT)
                <div className="flex items-center gap-2 font-normal">
                  <Switch
                    checked={formData.vtAtivo ?? true}
                    onCheckedChange={(v) => handleChange('vtAtivo', v)}
                  />
                  <Label className="text-xs">Ativar VT Padrão</Label>
                </div>
              </h4>

              {formData.vtAtivo !== false && (
                <div className="grid grid-cols-3 gap-4 p-4 bg-muted/20 rounded-lg border">
                  <div className="space-y-2">
                    <Label>Tipo de Lançamento</Label>
                    <Select
                      value={formData.vtTipo || 'Diário'}
                      onValueChange={(v) => handleChange('vtTipo', v)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Diário">Valor Diário</SelectItem>
                        <SelectItem value="Mensal">Valor Mensal Fixo</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.vtTipo === 'Mensal' ? (
                    <div className="space-y-2">
                      <Label>Valor Mensal (R$)</Label>
                      <Input
                        type="number"
                        step="0.01"
                        value={formData.vtValorMensal || ''}
                        onChange={(e) => handleChange('vtValorMensal', Number(e.target.value))}
                      />
                    </div>
                  ) : (
                    <>
                      <div className="space-y-2">
                        <Label>Valor Diário (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={formData.vtValorDiario || ''}
                          onChange={(e) => handleChange('vtValorDiario', Number(e.target.value))}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Qtd. de Dias (Máx {currentMonthDays})</Label>
                        <Input
                          type="number"
                          min="0"
                          max={currentMonthDays}
                          value={formData.vtDias || ''}
                          onChange={(e) =>
                            handleChange(
                              'vtDias',
                              Math.min(Number(e.target.value), currentMonthDays),
                            )
                          }
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="legado" className="p-6 flex-1 overflow-y-auto m-0">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-3">
              {columns
                .filter((c) => !['Nº DEPARTAMENTO', 'NOME'].includes(c))
                .map((key) => (
                  <div key={key} className="space-y-1">
                    <Label className="text-[10px] truncate" title={key}>
                      {key}
                    </Label>
                    <Input
                      value={formData[key] || ''}
                      onChange={(e) => handleChange(key, e.target.value)}
                      className="h-8 text-xs"
                    />
                  </div>
                ))}
            </div>
          </TabsContent>
        </Tabs>

        <DialogFooter className="p-6 border-t shrink-0">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={() => onSave(formData as CustomerRule)}>Salvar Alterações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
