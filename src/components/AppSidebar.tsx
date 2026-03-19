import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  HeartPulse,
  CalendarClock,
  FolderOpen,
  PieChart,
  Settings,
  ClipboardCheck,
  ShoppingCart,
} from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { cn } from '@/lib/utils'

const navItems = [
  { title: 'Dashboard', url: '/', icon: LayoutDashboard },
  { title: 'Colaboradores', url: '/employees', icon: Users },
  { title: 'Benefícios', url: '/benefits', icon: HeartPulse },
  { title: 'Compra de Benefícios', url: '/benefit-purchase', icon: ShoppingCart },
  { title: 'Frequência', url: '/frequency', icon: CalendarClock },
  { title: 'Documentos', url: '/documents', icon: FolderOpen },
  { title: 'Relatórios', url: '/reports', icon: PieChart },
  { title: 'Conferências', url: '/conferencias', icon: ClipboardCheck },
  { title: 'Regras de Clientes', url: '/customer-particularities', icon: Settings },
]

export function AppSidebar() {
  const location = useLocation()

  return (
    <Sidebar className="print:hidden">
      <SidebarHeader className="p-4 border-b border-sidebar-border flex flex-row items-center gap-2">
        <div className="bg-primary rounded-md p-1">
          <Users className="h-6 w-6 text-primary-foreground" />
        </div>
        <span className="font-semibold text-lg text-sidebar-foreground">Portal RH PME</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="gap-2 mt-4">
              {navItems.map((item) => {
                const isActive =
                  location.pathname === item.url ||
                  (item.url !== '/' && location.pathname.startsWith(item.url))
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      asChild
                      isActive={isActive}
                      tooltip={item.title}
                      className={cn(
                        'px-4 py-5 transition-all duration-200',
                        isActive
                          ? 'bg-primary/10 text-primary font-medium'
                          : 'text-muted-foreground hover:bg-muted',
                      )}
                    >
                      <Link to={item.url} className="flex items-center gap-3">
                        <item.icon className={cn('h-5 w-5', isActive ? 'text-primary' : '')} />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
