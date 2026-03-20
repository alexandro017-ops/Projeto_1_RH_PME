import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { CheckCircle2, Clock } from 'lucide-react'

export type ImportSummaryData = {
  matricula: string
  name: string
  horas: string
}

export function ImportSummaryModal({
  open,
  onOpenChange,
  data,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  data: ImportSummaryData[]
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[85vh] flex flex-col p-0 overflow-hidden">
        <DialogHeader className="p-6 pb-4 border-b shrink-0 bg-emerald-50/50">
          <DialogTitle className="flex items-center gap-2 text-2xl text-emerald-800">
            <CheckCircle2 className="h-7 w-7 text-emerald-600" />
            Importação Concluída
          </DialogTitle>
          <DialogDescription className="text-base mt-2 text-emerald-700/80">
            Foram processados <strong>{data.length}</strong> colaboradores. Resumo gerencial de
            Administração de Pessoal focado em controle de horas.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-auto p-6 bg-muted/10">
          <div className="rounded-xl border bg-card shadow-sm overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/50 sticky top-0 z-10 backdrop-blur-sm">
                <TableRow>
                  <TableHead className="w-[120px] font-bold">Matrícula</TableHead>
                  <TableHead className="font-bold">Colaborador</TableHead>
                  <TableHead className="text-right font-bold">Horas Trabalhadas (dias)</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((row, i) => (
                  <TableRow key={i} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-mono text-muted-foreground">
                      {row.matricula}
                    </TableCell>
                    <TableCell className="font-semibold">{row.name}</TableCell>
                    <TableCell className="text-right">
                      <div className="inline-flex items-center justify-end gap-2 bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-bold shadow-sm">
                        <Clock className="h-4 w-4" />
                        {row.horas}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {data.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="h-24 text-center text-muted-foreground">
                      Nenhum dado válido encontrado.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </div>
        <DialogFooter className="p-4 border-t shrink-0 bg-muted/20">
          <Button className="w-full sm:w-auto" size="lg" onClick={() => onOpenChange(false)}>
            Concluir e Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
