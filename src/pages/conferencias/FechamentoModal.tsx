import { useState, useEffect } from 'react'
import { CheckCircle2, Loader2, ArrowRight } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import useHrStore from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'

export function FechamentoModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const [step, setStep] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const { addProcessingLog, addESocialEvent } = useHrStore()
  const { toast } = useToast()

  const steps = [
    'Consolidação de Conferências',
    'Geração de Arquivo de Folha (Exportação)',
    'Coleta de Recibos eSocial S-2220',
    'Compilação de Dados DIRF Mensal',
  ]

  const handleStart = () => {
    setIsProcessing(true)
    setStep(0)

    let currentStep = 0
    const interval = setInterval(() => {
      currentStep++
      setStep(currentStep)
      if (currentStep >= steps.length) {
        clearInterval(interval)
        setIsProcessing(false)
        finalizeProcessing()
      }
    }, 1500)
  }

  const finalizeProcessing = () => {
    const today = new Date()
    const monthStr = `${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`
    const timeStr = `${today.toLocaleDateString('pt-BR')} ${today.getHours()}:${String(today.getMinutes()).padStart(2, '0')}`

    // Add Processing Log
    addProcessingLog({
      date: timeStr,
      action: `Fechamento Automático - Competência ${monthStr}`,
      details:
        'Processamento de folha concluído com sucesso, validações realizadas e arquivos gerados.',
      files: [
        { name: `Relatorio_Fechamento_${monthStr.replace('/', '')}.pdf`, type: 'PDF' },
        { name: `Exportacao_Dominio_${monthStr.replace('/', '')}.txt`, type: 'TXT' },
        { name: `Memoria_Calculo_${monthStr.replace('/', '')}.xlsx`, type: 'XLSX' },
      ],
    })

    // Add Mock ESocial Event
    addESocialEvent({
      event: 'S-1210',
      description: 'Pagamentos de Rendimentos do Trabalho',
      source: 'Consolidação de Fechamento Automático',
      timestamp: new Date().toLocaleString('pt-BR'),
      status: 'Enviado',
    })

    toast({
      title: 'Fechamento Concluído',
      description: 'Os relatórios de processamento foram gerados e estão disponíveis na aba Logs.',
    })
  }

  useEffect(() => {
    if (!open) {
      setStep(0)
      setIsProcessing(false)
    }
  }, [open])

  return (
    <Dialog open={open} onOpenChange={(o) => !isProcessing && onOpenChange(o)}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Fechamento de Mês Automático</DialogTitle>
          <DialogDescription>
            Execute o fluxo de automação para fechar a folha, consolidar dados e gerar as obrigações
            acessórias (eSocial/DIRF).
          </DialogDescription>
        </DialogHeader>

        <div className="py-6 space-y-6">
          <div className="space-y-4">
            {steps.map((s, index) => {
              const isCompleted = step > index
              const isCurrent = step === index && isProcessing

              return (
                <div key={index} className="flex items-center gap-3">
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
                  ) : isCurrent ? (
                    <Loader2 className="h-5 w-5 text-primary animate-spin shrink-0" />
                  ) : (
                    <div className="h-5 w-5 rounded-full border-2 border-muted-foreground/30 shrink-0 flex items-center justify-center text-[10px] text-muted-foreground font-medium">
                      {index + 1}
                    </div>
                  )}
                  <span
                    className={`text-sm ${isCompleted ? 'text-foreground font-medium' : isCurrent ? 'text-primary font-semibold' : 'text-muted-foreground'}`}
                  >
                    {s}
                  </span>
                </div>
              )
            })}
          </div>

          {isProcessing && (
            <div className="pt-2">
              <Progress value={(step / steps.length) * 100} className="h-2" />
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Processando etapa {step + 1} de {steps.length}...
              </p>
            </div>
          )}

          {step >= steps.length && !isProcessing && (
            <div className="space-y-4 mt-4 animate-fade-in">
              <div className="p-4 bg-emerald-50 text-emerald-700 rounded-md text-sm text-center border border-emerald-200 flex flex-col items-center gap-2 font-medium">
                <CheckCircle2 className="h-8 w-8 text-emerald-500 mb-1" />
                Fechamento concluído com sucesso! Os relatórios estão prontos.
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="border border-border/60 p-3 rounded-md bg-muted/20">
                  <p className="text-muted-foreground text-xs mb-1">Registros Processados</p>
                  <p className="text-xl font-bold">1.245</p>
                </div>
                <div className="border border-border/60 p-3 rounded-md bg-muted/20">
                  <p className="text-muted-foreground text-xs mb-1">Divergências Ajustadas</p>
                  <p className="text-xl font-bold text-amber-600">12</p>
                </div>
                <div className="border border-border/60 p-3 rounded-md col-span-2 bg-muted/20">
                  <p className="text-muted-foreground text-xs mb-2">Arquivos Gerados com Sucesso</p>
                  <div className="space-y-1.5">
                    <p className="font-medium flex justify-between items-center text-xs">
                      <span>eSocial S-2220 / S-1210</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </p>
                    <p className="font-medium flex justify-between items-center text-xs">
                      <span>DIRF Mensal</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </p>
                    <p className="font-medium flex justify-between items-center text-xs">
                      <span>Exportação Domínio (TXT)</span>
                      <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isProcessing}>
            {step >= steps.length ? 'Fechar' : 'Cancelar'}
          </Button>
          {step < steps.length && (
            <Button onClick={handleStart} disabled={isProcessing} className="gap-2">
              {isProcessing ? 'Processando...' : 'Iniciar Fechamento Automático'}{' '}
              {!isProcessing && <ArrowRight className="h-4 w-4" />}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
