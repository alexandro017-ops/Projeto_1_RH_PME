import { useState } from 'react'
import { FileUp, Loader2, Info } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useToast } from '@/hooks/use-toast'
import useHrStore from '@/stores/useHrStore'

export function PurchaseReportModal({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  const { toast } = useToast()
  const { importBenefitPurchases } = useHrStore()
  const [isUploading, setIsUploading] = useState(false)
  const [fileName, setFileName] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setFileName(e.target.files[0].name)
    }
  }

  const handleImport = () => {
    setIsUploading(true)

    // Simulate parsing and processing the file
    setTimeout(() => {
      // Mock data matching the layout provided in the user prompt
      const mockRecords = [
        {
          matricula: 'EMP-001',
          employeeName: 'Ana Silva',
          category: '01.02.10.Vale Transporte',
          departmentCode: '16501001',
          departmentName: 'Tecnologia / SP',
          purchaseDate: '28/01/2026',
          purchaseValue: 200.0,
        },
        {
          matricula: 'EMP-002',
          employeeName: 'Carlos Souza',
          category: '01.02.10.Vale Transporte',
          departmentCode: '16501001',
          departmentName: 'Recursos Humanos / SP',
          purchaseDate: '28/01/2026',
          purchaseValue: 500.0,
        },
        {
          matricula: 'EMP-001',
          employeeName: 'Ana Silva',
          category: '02.01.05.Vale Refeição',
          departmentCode: '16501001',
          departmentName: 'Tecnologia / SP',
          purchaseDate: '28/01/2026',
          purchaseValue: 650.0,
        },
      ]

      const logRecords = mockRecords.map((r) => ({
        matricula: r.matricula,
        departmentName: r.departmentName,
        employeeName: r.employeeName,
        benefitType: r.category,
        value: r.purchaseValue,
        action: 'Criado' as const,
      }))

      importBenefitPurchases(mockRecords, {
        date: new Date().toLocaleString('pt-BR'),
        type: 'Planilha de Compra Mensal',
        fileName: fileName || 'beneficios_importacao.xlsx',
        status: 'Sucesso',
        totalRecords: mockRecords.length,
        records: logRecords,
      })

      setIsUploading(false)
      toast({
        title: 'Planilha Importada',
        description:
          'Os valores de compra foram integrados ao sistema e estão disponíveis para o cálculo de folha.',
      })
      onOpenChange(false)
      setFileName('')
    }, 2000)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !isUploading && onOpenChange(o)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Importar Planilha de Benefícios</DialogTitle>
          <DialogDescription>
            Faça o upload do relatório da operadora de benefícios para atualizar as compras do mês.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Alert className="bg-blue-50 border-blue-200 text-blue-800">
            <Info className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-xs">
              O arquivo deve conter as colunas:{' '}
              <strong>
                MATRICULA, NOME, CATEGORIA, Nº DO DEPARTAMENTO, DEPARTAMENTO, DATA DA COMPRA, VALOR
                DA COMPRA
              </strong>
              .
            </AlertDescription>
          </Alert>

          <div className="space-y-2">
            <Label>Arquivo (XLSX, CSV)</Label>
            <div className="flex items-center gap-2">
              <Input
                type="file"
                accept=".csv, .xlsx, .xls"
                disabled={isUploading}
                onChange={handleFileChange}
              />
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isUploading}>
            Cancelar
          </Button>
          <Button onClick={handleImport} disabled={isUploading || !fileName} className="gap-2">
            {isUploading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Processando...
              </>
            ) : (
              <>
                <FileUp className="h-4 w-4" /> Importar Dados
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
