import { Settings, Building2, Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useToast } from '@/hooks/use-toast'

export default function CustomerParticularities() {
  const { toast } = useToast()

  const handleSave = () => {
    toast({
      title: 'Configurações Salvas',
      description: 'As particularidades do cliente foram atualizadas.',
    })
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Particularidade de Clientes</h1>
          <p className="text-muted-foreground">
            Configure os parâmetros e exceções específicas do seu contrato.
          </p>
        </div>
        <Button onClick={handleSave}>
          <Save className="mr-2 h-4 w-4" /> Salvar Alterações
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" /> Dados do Contrato
            </CardTitle>
            <CardDescription>Informações básicas e parâmetros financeiros.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="space-y-2">
              <Label>Nome do Cliente / Razão Social</Label>
              <Input placeholder="Ex: Tech Solutions Ltda" defaultValue="Tech Solutions Ltda" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Dia de Fechamento (Folha)</Label>
                <Select defaultValue="20">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="15">Dia 15</SelectItem>
                    <SelectItem value="20">Dia 20</SelectItem>
                    <SelectItem value="25">Dia 25</SelectItem>
                    <SelectItem value="30">Último dia do mês</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Centro de Custo Padrão</Label>
                <Input defaultValue="ADM-01" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Observações ou Notas Técnicas</Label>
              <Textarea
                placeholder="Insira detalhes sobre SLAs, multas, ou acordos específicos..."
                rows={4}
                defaultValue="Acordo coletivo base: TI/SindPD. Aplicar desconto de mensalidade sindical."
              />
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Settings className="h-5 w-5 text-primary" /> Regras e Exceções Operacionais
            </CardTitle>
            <CardDescription>
              Ative as lógicas customizadas aplicadas aos colaboradores.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between space-x-2">
              <div className="space-y-0.5">
                <Label className="text-base">Considerar DSR no desconto</Label>
                <p className="text-sm text-muted-foreground">
                  Inclui os finais de semana no cálculo de benefícios.
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <div className="space-y-0.5">
                <Label className="text-base">Permitir saldo devedor</Label>
                <p className="text-sm text-muted-foreground">
                  Colaborador pode ter débitos superiores ao salário líquido.
                </p>
              </div>
              <Switch />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <div className="space-y-0.5">
                <Label className="text-base">Aplicar teto sindical estrito</Label>
                <p className="text-sm text-muted-foreground">
                  Limita os descontos de benefícios rigidamente à convenção.
                </p>
              </div>
              <Switch defaultChecked />
            </div>
            <div className="flex items-center justify-between space-x-2">
              <div className="space-y-0.5">
                <Label className="text-base">Subsídio no Upgrade de Saúde</Label>
                <p className="text-sm text-muted-foreground">
                  Empresa participa do rateio no caso de upgrade de plano.
                </p>
              </div>
              <Switch />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
