import { useState } from 'react'
import { HeartPulse, Receipt, PlusCircle, Download, UploadCloud, Settings2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useHrStore from '@/stores/useHrStore'
import { PurchaseReportModal } from './benefits/PurchaseReportModal'
import { BenefitRulesModal } from './benefits/BenefitRulesModal'
import { useToast } from '@/hooks/use-toast'

export default function Benefits() {
  const { benefits } = useHrStore()
  const { toast } = useToast()
  const [reportOpen, setReportOpen] = useState(false)
  const [rulesOpen, setRulesOpen] = useState(false)

  const handleExport = () => {
    toast({ title: 'Exportação Concluída', description: 'O relatório de compras foi gerado.' })
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Benefícios e Descontos</h1>
          <p className="text-muted-foreground">
            Gestão de planos, regras de desconto e relatórios de compra.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setReportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Relatório
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Exportar Relatório
          </Button>
          <Button variant="secondary" onClick={() => setRulesOpen(true)}>
            <Settings2 className="mr-2 h-4 w-4" /> Regras de Cálculo
          </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {benefits.map((benefit) => (
          <Card
            key={benefit.id}
            className="relative overflow-hidden group hover:shadow-md transition-all"
          >
            <div className="absolute top-0 left-0 w-1 h-full bg-primary" />
            <CardHeader className="pb-3">
              <div className="flex justify-between items-start">
                <CardTitle className="text-lg">{benefit.name}</CardTitle>
                <div className="p-2 bg-primary/10 rounded-md">
                  <HeartPulse className="h-4 w-4 text-primary" />
                </div>
              </div>
              <CardDescription>{benefit.type}</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{benefit.description}</p>
              <div className="flex items-center justify-between">
                <span className="font-bold text-xl">R$ {benefit.value.toFixed(2)}</span>
                <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                  Gerenciar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        <Card className="border-dashed bg-transparent shadow-none hover:bg-muted/30 transition-colors cursor-pointer flex flex-col items-center justify-center p-6 text-center min-h-[180px]">
          <div className="p-3 bg-primary/10 text-primary rounded-full mb-3">
            <PlusCircle className="h-6 w-6" />
          </div>
          <span className="font-medium">Novo Benefício</span>
          <span className="text-xs text-muted-foreground mt-1">Adicionar plano ou auxílio</span>
        </Card>
      </div>

      <Card className="mt-8 border-dashed bg-transparent shadow-none">
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <Receipt className="h-10 w-10 text-muted-foreground mb-4" />
          <h3 className="font-medium text-lg">Memória de Cálculo</h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-sm mb-4">
            Veja como os benefícios são calculados e distribuídos pela empresa na aba de relatórios.
          </p>
          <Button variant="secondary">Acessar Relatório</Button>
        </CardContent>
      </Card>

      <PurchaseReportModal open={reportOpen} onOpenChange={setReportOpen} />
      <BenefitRulesModal open={rulesOpen} onOpenChange={setRulesOpen} />
    </div>
  )
}
