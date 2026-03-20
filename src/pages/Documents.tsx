import { FolderOpen, UploadCloud, FileText, Download, Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import useHrStore from '@/stores/useHrStore'

export default function Documents() {
  const { documents } = useHrStore()

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Cofre de Documentos</h1>
          <p className="text-muted-foreground">Repositório global para políticas e manuais.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-4">
          {(documents || []).map((doc) => (
            <Card key={doc.id} className="hover:shadow-md transition-shadow">
              <CardContent className="flex items-center p-4 gap-4">
                <div className="bg-primary/10 p-3 rounded-lg">
                  <FileText className="h-6 w-6 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{doc.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                    <Badge category={doc.category} />
                    <span>•</span>
                    <span>{new Date(doc.uploadDate).toLocaleDateString('pt-BR')}</span>
                    <span>•</span>
                    <span>{doc.size}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {(!documents || documents.length === 0) && (
            <Card className="bg-muted/30 border-dashed">
              <CardContent className="flex flex-col items-center justify-center p-8 text-center text-muted-foreground min-h-[150px]">
                <FolderOpen className="h-8 w-8 mb-4 opacity-50" />
                <p>Nenhum documento encontrado.</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-1">
          <Card className="border-dashed bg-muted/30 hover:bg-muted/50 transition-colors cursor-pointer group">
            <CardContent className="flex flex-col items-center justify-center p-8 text-center min-h-[250px]">
              <div className="p-4 bg-background rounded-full mb-4 group-hover:scale-110 transition-transform">
                <UploadCloud className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-medium mb-1">Upload de Arquivo</h3>
              <p className="text-xs text-muted-foreground">
                Arraste e solte ou clique para selecionar PDF, DOCX (Max 10MB)
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

function Badge({ category }: { category: string }) {
  return (
    <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-secondary text-secondary-foreground">
      {category}
    </span>
  )
}
