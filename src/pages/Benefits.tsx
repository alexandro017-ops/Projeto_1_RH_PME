import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  HeartPulse,
  PlusCircle,
  Download,
  UploadCloud,
  Settings2,
  ShoppingCart,
  History,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useHrStore from '@/stores/useHrStore'
import { PurchaseReportModal } from './benefits/PurchaseReportModal'
import { BenefitRulesModal } from './benefits/BenefitRulesModal'
import { PurchaseOptionsModal } from './benefits/PurchaseOptionsModal'
import { BenefitFormModal } from './benefits/BenefitFormModal'
import { useToast } from '@/hooks/use-toast'

export default function Benefits() {
  const { benefits, benefitPurchases } = useHrStore()
  const { toast } = useToast()
  const [reportOpen, setReportOpen] = useState(false)
  const [rulesOpen, setRulesOpen] = useState(false)
  const [purchaseOpen, setPurchaseOpen] = useState(false)
  const [newBenefitOpen, setNewBenefitOpen] = useState(false)

  const handleExport = () => {
    const headers = [
      'Matricula',
      'Nome do Colaborador',
      'Categoria',
      'Cód Dpto',
      'Nome do Departamento',
      'Data da Compra',
      'Valor da Compra',
      'Observações',
    ]
    const rows = benefitPurchases.map((p) =>
      [
        p.matricula,
        p.employeeName,
        p.category,
        p.departmentCode || '',
        p.departmentName || '',
        p.purchaseDate || '',
        p.purchaseValue.toString(),
        p.observacoes || '',
      ].join(';'),
    )
    const csvContent = headers.join(';') + '\n' + rows.join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'compras_beneficios_export.csv')
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    toast({
      title: 'Exportação Concluída',
      description: 'O relatório atual de compras foi gerado.',
    })
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Benefícios e Descontos</h1>
          <p className="text-muted-foreground">
            Gestão de planos, compras e regras automatizadas para folha.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <Button variant="outline" onClick={() => setReportOpen(true)}>
            <UploadCloud className="mr-2 h-4 w-4" /> Importar Planilha
          </Button>
          <Button variant="outline" asChild>
            <Link to="/import-logs">
              <History className="mr-2 h-4 w-4" /> Logs de Importação
            </Link>
          </Button>
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" /> Exportar
          </Button>
          <Button variant="secondary" onClick={() => setPurchaseOpen(true)}>
            <ShoppingCart className="mr-2 h-4 w-4" /> Opções de Compra
          </Button>
          <Button onClick={() => setRulesOpen(true)}>
            <Settings2 className="mr-2 h-4 w-4" /> Regras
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

        <Card
          className="border-dashed bg-transparent shadow-none hover:bg-muted/30 transition-colors cursor-pointer flex flex-col items-center justify-center p-6 text-center min-h-[180px]"
          onClick={() => setNewBenefitOpen(true)}
        >
          <div className="p-3 bg-primary/10 text-primary rounded-full mb-3">
            <PlusCircle className="h-6 w-6" />
          </div>
          <span className="font-medium">Novo Benefício</span>
          <span className="text-xs text-muted-foreground mt-1">Cadastrar plano no portfólio</span>
        </Card>
      </div>

      <PurchaseReportModal open={reportOpen} onOpenChange={setReportOpen} />
      <BenefitRulesModal open={rulesOpen} onOpenChange={setRulesOpen} />
      <PurchaseOptionsModal open={purchaseOpen} onOpenChange={setPurchaseOpen} />
      <BenefitFormModal open={newBenefitOpen} onOpenChange={setNewBenefitOpen} />
    </div>
  )
}
