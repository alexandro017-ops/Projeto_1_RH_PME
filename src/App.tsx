import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { HrProvider } from '@/stores/useHrStore'

import Layout from './components/Layout'
import Index from './pages/Index'
import Employees from './pages/Employees'
import Benefits from './pages/Benefits'
import Frequency from './pages/Frequency'
import Documents from './pages/Documents'
import Reports from './pages/Reports'
import Conferencias from './pages/Conferencias'
import CustomerParticularities from './pages/CustomerParticularities'
import ImportLogs from './pages/ImportLogs'
import BenefitPurchase from './pages/BenefitPurchase'
import NotFound from './pages/NotFound'

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <HrProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Index />} />
            <Route path="employees" element={<Employees />} />
            <Route path="benefits" element={<Benefits />} />
            <Route path="benefit-purchase" element={<BenefitPurchase />} />
            <Route path="frequency" element={<Frequency />} />
            <Route path="documents" element={<Documents />} />
            <Route path="reports" element={<Reports />} />
            <Route path="conferencias" element={<Conferencias />} />
            <Route path="customer-particularities" element={<CustomerParticularities />} />
            <Route path="import-logs" element={<ImportLogs />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HrProvider>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
