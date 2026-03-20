import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { FrequencyRecord } from '@/lib/types'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'

interface FrequencyFormModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  record?: FrequencyRecord | null
}

export function FrequencyFormModal({ open, onOpenChange, record }: FrequencyFormModalProps) {
  if (!record) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Detalhes da Frequência</DialogTitle>
          <DialogDescription>
            Visualização dos dados brutos importados e regras aplicadas.
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-muted/40 p-4 rounded-lg">
            <div>
              <Label className="text-xs text-muted-foreground">Colaborador</Label>
              <p className="font-medium text-sm">{record.employeeName}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Departamento</Label>
              <div className="flex items-center gap-1 mt-0.5">
                <Badge variant="outline" className="text-[10px] px-1 h-4">
                  {record.departmentNumber}
                </Badge>
                <p className="font-medium text-sm truncate">{record.departmentName}</p>
              </div>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">HE Padrão</Label>
              <p className="font-medium text-sm text-blue-600">{record.overtime}</p>
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Adic. Noturno</Label>
              <p className="font-medium text-sm text-purple-600">{record.nightShift}</p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-sm font-medium border-b pb-2">
              Dias Processados ({record.daysWorked} válidos)
            </h4>
            <ScrollArea className="h-[250px] rounded-md border p-2">
              <div className="space-y-2">
                {record.daysData.map((day, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 hover:bg-muted/50 rounded-md text-sm"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-muted-foreground w-20">{day.date}</span>
                      <Badge
                        variant={
                          day.status === 'present'
                            ? 'default'
                            : day.status === 'weekend'
                              ? 'outline'
                              : 'destructive'
                        }
                        className="w-20 justify-center text-[10px]"
                      >
                        {day.status}
                      </Badge>
                    </div>

                    <div className="flex-1 flex justify-center gap-1 px-4">
                      {day.punches.map((p, i) => (
                        <Badge key={i} variant="secondary" className="text-[10px]">
                          {p}
                        </Badge>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 w-32 justify-end">
                      <span className="text-xs text-muted-foreground">Valor Bruto:</span>
                      <code className="bg-muted px-1.5 py-0.5 rounded text-xs font-semibold">
                        {day.rawValue || '-'}
                      </code>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
