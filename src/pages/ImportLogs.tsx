import { useState } from 'react'
import { Search, Eye, Download, FileSpreadsheet, ArrowLeft, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import useHrStore from '@/stores/useHrStore'
import { ImportLog } from '@/lib/types'
import { useToast } from '@/hooks/use-toast'

export default function ImportLogs() {
  const navigate = useNavigate()
  const { importLogs, deleteImportLog } = useHrStore()
  const { toast } = useToast()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLog, setSelectedLog] = useState<ImportLog | null>(null)

  const filteredLogs = importLogs.filter(
    (log) =>
      log.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (log.fileName && log.fileName.toLowerCase().includes(searchTerm.toLowerCase())),
  )

  const handleDownload = () => {
    toast({
      title: 'Download Iniciado',
      description: `Baixando arquivo ${selectedLog?.fileName || 'planilha.csv'}...`,
    })

    setTimeout(() => {
      const a = document.createElement('a')
      const fileName = selectedLog?.fileName || 'export.csv'
      const ext = fileName.split('.').pop()?.toLowerCase()

      if (ext === 'pdf') {
        a.href =
          'data:application/pdf;base64,JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXMKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCiAgL1Jlc291cmNlcyA8PAogICAgL0ZvbnQgPDwKICAgICAgL0YxIDQgMCBSCj4+CiAgPj4KICAvQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCgo0IDAgb2JqCjw8CiAgL1R5cGUgL0ZvbnQKICAvU3VidHlwZSAvVHlwZTEKICAvQmFzZUZvbnQgL1RpbWVzLVJvbWFuCj4+CmVuZG9iagoKNSAwIG9iago8PAogIC9MZW5ndGggMzAKPj4Kc3RyZWFtCkJUCi9GMSAxOCBUZgowIDUwIFRkCihIZWxsbyBXb3JsZCkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjggMDAwMDAgbiAKMDAwMDAwMDE2NyAwMDAwMCBuIAowMDAwMDAwMjU2IDAwMDAwIG4gCjAwMDAwMDAzNDQgMDAwMDAgbiAKdHJhaWxlcgo8PAogIC9TaXplIDYKICAvUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKNTEyCiUlRU9GCg=='
      } else if (ext === 'xlsx' || ext === 'xls') {
        a.href =
          'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,Dummy'
      } else {
        a.href = 'data:text/plain;charset=utf-8,Planilha%20de%20Importacao%20Simulada'
      }

      a.download = fileName
      a.click()
    }, 500)
  }

  const handleDelete = (id: string) => {
    deleteImportLog(id)
    toast({ title: 'Log Removido', description: 'O registro de importação foi apagado.' })
  }

  return (
    <div className="space-y-6 animate-fade-in-up h-full flex flex-col">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" onClick={() => navigate('/')} className="h-9 w-9">
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Logs de Importação</h1>
            <p className="text-muted-foreground">
              Acompanhe o histórico de processamento de planilhas de benefícios e detalhes de
              integração.
            </p>
          </div>
        </div>
      </div>

      <Card className="shadow-sm flex-1 flex flex-col min-h-0 overflow-hidden border-border/60">
        <div className="p-4 border-b shrink-0 flex gap-4 items-center bg-muted/20">
          <div className="relative max-w-md w-full">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar por arquivo ou tipo..."
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <CardContent className="p-0 flex-1 overflow-auto">
          <Table className="relative min-w-full">
            <TableHeader className="sticky top-0 bg-muted/90 backdrop-blur-sm z-10">
              <TableRow>
                <TableHead>Data / Hora</TableHead>
                <TableHead>Arquivo de Origem</TableHead>
                <TableHead className="text-center">Registros</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.map((log) => (
                <TableRow key={log.id} className="hover:bg-muted/30 group">
                  <TableCell className="font-medium whitespace-nowrap text-muted-foreground">
                    {log.date}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                      <span className="font-medium">{log.fileName || log.type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-center font-semibold">{log.totalRecords}</TableCell>
                  <TableCell>
                    <Badge
                      className={
                        log.status === 'Sucesso'
                          ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                          : 'bg-destructive hover:bg-destructive/90 text-white'
                      }
                    >
                      {log.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="sm" onClick={() => setSelectedLog(log)}>
                        <Eye className="h-4 w-4 mr-1" /> Detalhes
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(log.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredLogs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    Nenhum log de importação encontrado.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={!!selectedLog} onOpenChange={(o) => !o && setSelectedLog(null)}>
        <DialogContent className="max-w-5xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader className="shrink-0 flex flex-row items-start justify-between pr-6">
            <div>
              <DialogTitle>Detalhes da Integração</DialogTitle>
              <DialogDescription>
                Arquivo: <strong>{selectedLog?.fileName || selectedLog?.type}</strong> <br />
                Processado em: {selectedLog?.date} - Status: {selectedLog?.status}
              </DialogDescription>
            </div>
            <Button variant="outline" size="sm" className="gap-2 shrink-0" onClick={handleDownload}>
              <Download className="h-4 w-4" /> Baixar Planilha
            </Button>
          </DialogHeader>
          <div className="flex-1 overflow-auto min-h-0 py-4 border rounded-md mt-4">
            <Table>
              <TableHeader className="bg-muted/50 sticky top-0">
                <TableRow>
                  <TableHead className="w-[120px]">Ação / Status</TableHead>
                  <TableHead>Colaborador</TableHead>
                  <TableHead>Matrícula</TableHead>
                  <TableHead>Competência</TableHead>
                  <TableHead>Categoria / Benefício</TableHead>
                  <TableHead className="text-right">Valor Integrado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedLog?.records.slice(0, 500).map((record, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Badge
                        variant={record.action === 'Criado' ? 'default' : 'secondary'}
                        className={
                          record.action === 'Criado'
                            ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                            : ''
                        }
                      >
                        {record.action || 'Integrado'}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">{record.employeeName}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {record.matricula || '-'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {record.competence || '-'}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {record.benefitType}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-primary">
                      R$ {record.value.toFixed(2)}
                    </TableCell>
                  </TableRow>
                ))}
                {(selectedLog?.records.length || 0) > 500 && (
                  <TableRow>
                    <TableCell
                      colSpan={6}
                      className="text-center py-4 text-muted-foreground font-medium bg-muted/10"
                    >
                      Mostrando primeiros 500 registros de {selectedLog?.records.length} totais.
                      Exporte o arquivo para ver a totalidade.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
