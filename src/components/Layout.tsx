import { Outlet } from 'react-router-dom'
import { SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './AppSidebar'
import { AppHeader } from './AppHeader'

export default function Layout() {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col bg-slate-50/50 md:flex-row dark:bg-background print:bg-white print:min-h-0">
        <AppSidebar />
        <div className="flex flex-1 flex-col sm:gap-4 sm:py-4 md:pl-0 w-full overflow-hidden print:p-0 print:overflow-visible">
          <div className="sm:px-4 sm:rounded-xl overflow-hidden flex flex-col flex-1 border shadow-sm bg-background print:border-none print:shadow-none print:px-0 print:rounded-none">
            <AppHeader />
            <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-slate-50 dark:bg-background/95 print:p-0 print:overflow-visible print:bg-white">
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </SidebarProvider>
  )
}
