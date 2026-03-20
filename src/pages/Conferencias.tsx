import { useState } from 'react'
import {
  AlertCircle,
  CheckCircle2,
  Filter,
  PlayCircle,
  FileText,
  Download,
  ActivitySquare,
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import useHrStore from '@/stores/useHrStore'
import { FechamentoModal } from './conferencias/FechamentoModal'
import { useToast } from '@/hooks/use-toast'

export default function Conferencias() {
  const { audits = [], employees = [], processingLogs = [], eSocialEvents = [] } = useHrStore()
  const { toast } = useToast()
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [fechamentoOpen, setFechamentoOpen] = useState(false)

  const getEmployeeName = (id: string) =>
    (employees || []).find((e) => e?.id === id)?.name || 'Desconhecido'

  // Defensive filtering: Ensure audits is treated as an array
  const divergencias = (audits ?? []).filter((a) => a?.status === 'Divergente')

  const handleDownloadFile = (fileName: string) => {
    toast({
      title: 'Download Iniciado',
      description: `Gerando o arquivo ${fileName} para download...`,
    })

    setTimeout(() => {
      const a = document.createElement('a')
      const ext = fileName.split('.').pop()?.toLowerCase()

      if (ext === 'pdf') {
        a.href =
          'data:application/pdf;base64,JVBERi0xLjcKCjEgMCBvYmogICUgZW50cnkgcG9pbnQKPDwKICAvVHlwZSAvQ2F0YWxvZwogIC9QYWdlcyAyIDAgUgo+PgplbmRvYmoKCjIgMCBvYmoKPDwKICAvVHlwZSAvUGFnZXMKICAvTWVkaWFCb3ggWyAwIDAgMjAwIDIwMCBdCiAgL0NvdW50IDEKICAvS2lkcyBbIDMgMCBSIF0KPj4KZW5kb2JqCgozIDAgb2JqCjw8CiAgL1R5cGUgL1BhZ2UKICAvUGFyZW50IDIgMCBSCiAgL1Jlc291cmNlcyA8PAogICAgL0ZvbnQgPDwKICAgICAgL0YxIDQgMCBSCj4+CiAgPj4KICAvQ29udGVudHMgNSAwIFIKPj4KZW5kb2JqCgo0IDAgb2JqCjw8CiAgL1R5cGUgL0ZvbnQKICAvU3VidHlwZSAvVHlwZTEKICAvQmFzZUZvbnQgL1RpbWVzLVJvbWFuCj4+CmVuZG9iagoKNSAwIG9iago8PAogIC9MZW5ndGggMzAKPj4Kc3RyZWFtCkJUCi9GMSAxOCBUZgowIDUwIFRkCihIZWxsbyBXb3JsZCkgVGoKRVQKZW5kc3RyZWFtCmVuZG9iagoKeHJlZgowIDYKMDAwMDAwMDAwMCA2NTUzNSBmIAowMDAwMDAwMDEwIDAwMDAwIG4gCjAwMDAwMDAwNjggMDAwMDAgbiAKMDAwMDAwMDE2NyAwMDAwMCBuIAowMDAwMDAwMjU2IDAwMDAwIG4gCjAwMDAwMDAzNDQgMDAwMDAgbiAKdHJhaWxlcgo8PAogIC9TaXplIDYKICAvUm9vdCAxIDAgUgo+PgpzdGFydHhyZWYKNTEyCiUlRU9GCg=='
      } else if (ext === 'xlsx' || ext === 'xls') {
        a.href =
          'data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,Dummy'
      } else {
        a.href = 'data:text/plain;charset=utf-8,Arquivo%20simulado%20de%20exportacao'
      }

      a.download = fileName
      a.click()
    }, 800)
  }

  const renderTableForType = (type: string) => {
    // Defensive filtering: Ensure audits is treated as an array
    const data = (audits ?? []).filter(
      (a) => a?.type === type && (filterStatus === 'all' || a?.status === filterStatus),
    )

    return (
      <Card className="shadow-sm">
        <CardHeader className="pb-2 border-b">
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-lg">Auditoria: {type}</CardTitle>
              <CardDescription>
                Verificação de valores processados vs esperados ({data.length} registros)
              </CardDescription>
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-[180px]">
                <Filter className="w-4 h-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filtrar por Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Registros</SelectItem>
                <SelectItem value="Divergente">Apenas Divergentes</SelectItem>
                <SelectItem value="OK">Apenas Validados (OK)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Colaborador</TableHead>
                <TableHead>Competência</TableHead>
                <TableHead className="text-right">Valor Esperado</TableHead>
                <TableHead className="text-right">Processado</TableHead>
                <TableHead className="text-right">Diferença</TableHead>
                <TableHead className="text-center w-[120px]">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((audit) => {
                const diff = (audit.actualValue || 0) - (audit.expectedValue || 0)
                return (
                  <TableRow key={audit.id} className="group">
                    <TableCell className="font-medium">
                      {getEmployeeName(audit.employeeId)}
                    </TableCell>
                    <TableCell>{audit.competence}</TableCell>
                    <TableCell className="text-right">
                      R$ {(audit.expectedValue || 0).toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right font-medium">
                      R$ {(audit.actualValue || 0).toFixed(2)}
                    </TableCell>
                    <TableCell
                      className={`text-right font-semibold ${diff !== 0 ? 'text-destructive' : 'text-emerald-600'}`}
                    >
                      {diff > 0 ? '+' : ''}
                      {diff.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-center">
                      {audit.status === 'OK' ? (
                        <Badge
                          variant="outline"
                          className="border-emerald-500 text-emerald-600 gap-1 bg-emerald-50"
                        >
                          <CheckCircle2 className="w-3 h-3" /> OK
                        </Badge>
                      ) : (
                        <Badge variant="destructive" className="gap-1">
                          <AlertCircle className="w-3 h-3" /> Divergente
                        </Badge>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
              {data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    Nenhum registro encontrado para este filtro.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Conferências & Relatórios</h1>
          <p className="text-muted-foreground">
            Auditoria de descontos e acesso aos relatórios do fechamento automático.
          </p>
        </div>
        <Button
          className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white"
          onClick={() => setFechamentoOpen(true)}
        >
          <PlayCircle className="h-4 w-4" /> Fechamento de Mês Automático
        </Button>
      </div>

      <Tabs defaultValue="pendencias" className="w-full">
        <div className="overflow-x-auto pb-2">
          <TabsList className="inline-flex min-w-max h-auto flex-wrap p-1 mb-2">
            <TabsTrigger
              value="pendencias"
              className="data-[state=active]:text-destructive data-[state=active]:bg-destructive/10 h-9"
            >
              Pendências{' '}
              {divergencias.length > 0 && (
                <Badge variant="destructive" className="ml-2 px-1.5 py-0 min-w-[20px] h-5">
                  {divergencias.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="vt" className="h-9">
              Desc. VT
            </TabsTrigger>
            <TabsTrigger value="vr" className="h-9">
              Benef. VR
            </TabsTrigger>
            <TabsTrigger value="emprestimos" className="h-9">
              Empréstimos
            </TabsTrigger>
            <TabsTrigger value="saude" className="h-9">
              Saúde
            </TabsTrigger>
            <TabsTrigger value="processamento" className="h-9 gap-2">
              <FileText className="h-4 w-4" /> Relatórios de Processamento
            </TabsTrigger>
            <TabsTrigger value="esocial" className="h-9 gap-2">
              <ActivitySquare className="h-4 w-4" /> eSocial Monitor
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="pendencias" className="space-y-4">
          <Card className="border-destructive/30 shadow-sm">
            <CardHeader className="pb-3 border-b bg-destructive/5">
              <CardTitle className="text-lg text-destructive flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Painel de Pendências e Divergências
              </CardTitle>
              <CardDescription className="text-destructive/80">
                Atenção: Os colaboradores abaixo apresentam inconsistências entre o valor esperado e
                o processado. Regularize antes do fechamento.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/30">
                    <TableHead>Colaborador</TableHead>
                    <TableHead>Tipo de Lançamento</TableHead>
                    <TableHead>Competência</TableHead>
                    <TableHead className="text-right">Diferença</TableHead>
                    <TableHead className="text-center w-[140px]">Ação</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {divergencias.map((audit) => {
                    const diff = (audit.actualValue || 0) - (audit.expectedValue || 0)
                    return (
                      <TableRow key={audit.id}>
                        <TableCell className="font-medium">
                          {getEmployeeName(audit.employeeId)}
                        </TableCell>
                        <TableCell>{audit.type}</TableCell>
                        <TableCell>{audit.competence}</TableCell>
                        <TableCell className="text-right font-semibold text-destructive">
                          {diff > 0 ? '+' : ''}
                          {diff.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button variant="outline" size="sm" className="h-8">
                            Ajustar Manual
                          </Button>
                        </TableCell>
                      </TableRow>
                    )
                  })}
                  {divergencias.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                        Nenhuma pendência encontrada. Tudo certo!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="vt" className="space-y-4">
          {renderTableForType('VT')}
        </TabsContent>
        <TabsContent value="vr" className="space-y-4">
          {renderTableForType('VR')}
        </TabsContent>
        <TabsContent value="emprestimos" className="space-y-4">
          {renderTableForType('Empréstimos')}
        </TabsContent>
        <TabsContent value="saude" className="space-y-4">
          {renderTableForType('Plano de Saúde')}
        </TabsContent>

        <TabsContent value="processamento" className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                Arquivos do Fechamento Automático
              </CardTitle>
              <CardDescription>
                Histórico de fechamentos automáticos e relatórios gerados disponíveis para download
                (PDF, TXT, Excel).
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[180px]">Data / Hora</TableHead>
                    <TableHead>Ação Realizada</TableHead>
                    <TableHead className="w-[350px]">Arquivos Gerados (Download)</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(processingLogs ?? []).map((log) => (
                    <TableRow key={log.id} className="group hover:bg-muted/30">
                      <TableCell className="font-medium whitespace-nowrap text-muted-foreground align-top pt-4">
                        {log.date}
                      </TableCell>
                      <TableCell className="align-top pt-4">
                        <div className="font-medium text-foreground">{log.action}</div>
                        <div className="text-xs text-muted-foreground mt-1 max-w-md">
                          {log.details}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1.5 py-2">
                          {(log.files ?? []).map((f, i) => (
                            <Button
                              key={i}
                              variant="outline"
                              size="sm"
                              className="w-full justify-start text-xs h-8"
                              onClick={() => handleDownloadFile(f.name)}
                            >
                              <Download className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                              <span className="truncate flex-1 text-left">{f.name}</span>
                              <Badge
                                variant="secondary"
                                className="ml-2 text-[9px] h-5 px-1.5 bg-muted"
                              >
                                {f.type}
                              </Badge>
                            </Button>
                          ))}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(processingLogs ?? []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                        Nenhum processamento registrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="esocial" className="space-y-4">
          <Card className="shadow-sm">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-lg flex items-center gap-2">
                Eventos eSocial Capturados
              </CardTitle>
              <CardDescription>
                Transparência sobre os eventos coletados automaticamente pelo sistema e seus status.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-muted/50">
                    <TableHead className="w-[120px]">Evento</TableHead>
                    <TableHead>Descrição</TableHead>
                    <TableHead>Origem / Coleta</TableHead>
                    <TableHead className="w-[180px]">Data / Hora</TableHead>
                    <TableHead className="w-[120px] text-center">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(eSocialEvents ?? []).map((evt) => (
                    <TableRow key={evt.id}>
                      <TableCell>
                        <Badge className="bg-indigo-100 text-indigo-700 hover:bg-indigo-200 shadow-none border-indigo-200">
                          {evt.event}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">{evt.description}</TableCell>
                      <TableCell className="text-muted-foreground">{evt.source}</TableCell>
                      <TableCell className="text-sm">{evt.timestamp}</TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="border-emerald-500 text-emerald-600">
                          {evt.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {(eSocialEvents ?? []).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                        Nenhum evento eSocial registrado.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <FechamentoModal open={fechamentoOpen} onOpenChange={setFechamentoOpen} />
    </div>
  )
}
