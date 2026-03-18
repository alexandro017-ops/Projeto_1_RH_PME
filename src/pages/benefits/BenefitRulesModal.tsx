import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useToast } from '@/hooks/use-toast'
import { Calculator } from 'lucide-react'

export function BenefitRulesModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { toast } = useToast()
  const [healthRule, setHealthRule] = useState('Valores fixos')
  const [basePlan, setBasePlan] = useState(150)
  const [finalPlan, setFinalPlan] = useState(240)

  const handleSave = () => {
    toast({
      title: 'Regras de Cálculo Salvas',
      description: 'O motor de regras foi atualizado com sucesso.',
    })
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" /> Regras de Cálculo e Desconto
          </DialogTitle>
          <DialogDescription>
            Configure as lógicas complexas para automatizar as deduções na folha de pagamento.
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="vtvr" className="w-full mt-2">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="vtvr">VT / VR / Fretado</TabsTrigger>
            <TabsTrigger value="health">Plano de Saúde</TabsTrigger>
          </TabsList>

          <TabsContent value="vtvr" className="space-y-4 py-4 mt-2">
            <div className="space-y-2">
              <Label>Tipo de Benefício</Label>
              <Select defaultValue="vt">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="vt">Vale Transporte (VT)</SelectItem>
                  <SelectItem value="vr">Vale Refeição (VR)</SelectItem>
                  <SelectItem value="fretado">Fretado</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Lógica de Cálculo do Desconto</Label>
              <Select defaultValue="perc_salario">
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fixo">Valor Fixo</SelectItem>
                  <SelectItem value="perc_compra">Percentual sobre compra</SelectItem>
                  <SelectItem value="perc_salario">Percentual sobre salário</SelectItem>
                  <SelectItem value="perc_teto">Percentual sobre salário com teto</SelectItem>
                  <SelectItem value="dias">Valor unitário x dias trabalhados</SelectItem>
                  <SelectItem value="deducao">Valor unitário diário com dedução semanal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Parâmetro (R$ ou %)</Label>
              <Input type="number" placeholder="Ex: 6.00" defaultValue="6" />
              <p className="text-xs text-muted-foreground mt-1">
                Este valor será utilizado de acordo com a lógica selecionada acima.
              </p>
            </div>
          </TabsContent>

          <TabsContent value="health" className="space-y-4 py-4 mt-2">
            <div className="space-y-2">
              <Label>Modelo de Custeio e Rateio</Label>
              <Select value={healthRule} onValueChange={setHealthRule}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Valores fixos">Valores fixos</SelectItem>
                  <SelectItem value="Tabelados">Tabelados (por faixa etária/categoria)</SelectItem>
                  <SelectItem value="Percentuais">Percentuais</SelectItem>
                  <SelectItem value="Upgrade de Plano">Upgrade de Plano</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {healthRule === 'Upgrade de Plano' ? (
              <div className="space-y-4 p-5 bg-muted/30 rounded-lg border border-border shadow-sm">
                <div className="space-y-2">
                  <Label>Valor do plano ofertado pela empresa (R$)</Label>
                  <Input
                    type="number"
                    value={basePlan}
                    onChange={(e) => setBasePlan(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Valor do plano final escolhido (R$)</Label>
                  <Input
                    type="number"
                    value={finalPlan}
                    onChange={(e) => setFinalPlan(Number(e.target.value))}
                  />
                </div>
                <div className="flex items-center justify-between font-medium text-sm pt-4 border-t mt-4">
                  <span className="text-muted-foreground">
                    Diferença a ser paga pelo colaborador:
                  </span>
                  <span className="text-primary text-xl font-bold">
                    R$ {Math.max(0, finalPlan - basePlan).toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <Label>Valor/Percentual Base de Rateio</Label>
                <Input placeholder="Defina o valor base para descontos" />
              </div>
            )}
          </TabsContent>
        </Tabs>

        <DialogFooter className="mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancelar
          </Button>
          <Button onClick={handleSave}>Salvar Configurações</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
