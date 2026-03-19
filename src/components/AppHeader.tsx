import { Bell, Search } from 'lucide-react'
import { SidebarTrigger } from '@/components/ui/sidebar'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import useHrStore from '@/stores/useHrStore'
import { useToast } from '@/hooks/use-toast'

export function AppHeader() {
  const { isTestMode, toggleTestMode } = useHrStore()
  const { toast } = useToast()

  const handleToggleTestMode = () => {
    toggleTestMode()
    if (!isTestMode) {
      toast({
        title: 'Base Teste Ativada',
        description: 'Alterações e edições não afetarão a produção.',
        variant: 'default',
      })
    } else {
      toast({
        title: 'Produção Ativada',
        description: 'Você voltou ao ambiente real da empresa.',
      })
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-4 border-b bg-background px-4 shadow-sm sm:px-6 print:hidden">
      <SidebarTrigger className="-ml-1" />
      <div className="flex flex-1 items-center gap-4 md:gap-8">
        <div className="relative w-full max-w-md hidden md:block">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar colaboradores, documentos..."
            className="w-full bg-muted/50 pl-9 border-none focus-visible:ring-1"
          />
        </div>
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center space-x-2 bg-muted/30 p-1.5 rounded-full px-3 border shadow-sm transition-colors duration-300">
            <Switch id="test-mode" checked={isTestMode} onCheckedChange={handleToggleTestMode} />
            <Label
              htmlFor="test-mode"
              className={`text-xs cursor-pointer transition-colors duration-300 ${isTestMode ? 'text-amber-500 font-bold' : 'text-muted-foreground'}`}
            >
              {isTestMode ? 'Base Teste' : 'Produção'}
            </Label>
          </div>
          <Button variant="ghost" size="icon" className="relative text-muted-foreground">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-destructive"></span>
            <span className="sr-only">Notificações</span>
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-9 w-9 rounded-full">
                <Avatar className="h-9 w-9">
                  <AvatarImage
                    src="https://img.usecurling.com/ppl/thumbnail?gender=female&seed=99"
                    alt="User avatar"
                  />
                  <AvatarFallback>RH</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Fernanda Lima</p>
                  <p className="text-xs leading-none text-muted-foreground">fernanda@empresa.com</p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>Perfil</DropdownMenuItem>
              <DropdownMenuItem>Configurações</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem className="text-destructive">Sair</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  )
}
