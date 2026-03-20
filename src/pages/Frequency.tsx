import { useState } from 'react'
import { Search, Eye, Edit, FileDown, Trash } from 'lucide-react'
import { Input } from '@/components/ui/input'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useHrStore from '@/stores/useHrStore'
import { FrequencyRecord } from '@/lib/types'
import { FrequencyImportModal } from './frequency/FrequencyImportModal'
import { FrequencyDetailsModal } from './frequency/FrequencyDetailsModal'

export default function Frequency() {
  const { frequencyRecords, deleteFrequencyRecords } = useHrStore()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRecord, setSelectedRecord] = useState<FrequencyRecord | null>(null)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [detailsMode, setDetailsMode] = useState<'view' | 'edit'>('view')

  const filtered = frequencyRecords.filter(
    (r) =>
      r.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.matricula?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.departamento?.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleView = (record: FrequencyRecord) => {
    setSelectedRecord(record)
    setDetailsMode('view')
    setDetailsOpen(true)
  }

  const handleEdit = (record: FrequencyRecord) => {
    setSelectedRecord(record)
    setDetailsMode('edit')
    setDetailsOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este registro?')) {
      deleteFrequencyRecords([id])
    }
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Apuração de Ponto</h1>
          <p className="text-muted-foreground">
            Gestão consolidada de horas trabalhadas e ocorrências.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="gap-2">
            <FileDown className="h-4 w-4" /> Exportar
          </Button>
          <FrequencyImportModal />
        </div>
      </div>

      <Card className="shadow-sm">
        <CardContent className="p-0">
          <div className="p-4 border-b flex justify-between items-center">
            <div className="relative max-w-sm w-full">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar por nome, matrícula..."
                className="pl-9"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Matrícula</TableHead>
                <TableHead>Nome</TableHead>
                <TableHead>Admissão</TableHead>
                <TableHead>Departamento</TableHead>
                <TableHead>Localização</TableHead>
                <TableHead className="text-center">Dias Trabalhados</TableHead>
                <TableHead className="text-right">Ações</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                    Nenhum registro de frequência encontrado. Importe uma planilha para começar.
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((record) => (
                  <TableRow key={record.id} className="hover:bg-muted/50 transition-colors">
                    <TableCell className="font-medium text-muted-foreground">
                      {record.matricula}
                    </TableCell>
                    <TableCell className="font-semibold">{record.nome}</TableCell>
                    <TableCell>{record.dataAdmissao || '-'}</TableCell>
                    <TableCell>{record.departamento || '-'}</TableCell>
                    <TableCell>{record.localizacao || '-'}</TableCell>
                    <TableCell className="text-center font-bold text-primary">
                      {record.horasTrabalhadasDias !== undefined
                        ? record.horasTrabalhadasDias === ''
                          ? '0'
                          : record.horasTrabalhadasDias
                        : record.daysWorked || '0'}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleView(record)}
                          title="Visualizar"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(record)}
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(record.id)}
                          title="Excluir"
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <FrequencyDetailsModal
        record={selectedRecord}
        open={detailsOpen}
        onOpenChange={setDetailsOpen}
        mode={detailsMode}
      />
    </div>
  )
}
