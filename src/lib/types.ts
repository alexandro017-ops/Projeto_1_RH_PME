export type Employee = {
  id: string
  name: string
  role: string
  department: string
  status: 'Ativo' | 'Inativo' | 'Férias' | 'Afastado'
  admissionDate: string
  email?: string
  phone?: string
}

export type DailyPunch = {
  date: string
  status: 'present' | 'absent' | 'weekend' | 'holiday'
  punches: string[]
  rawValue: string // The raw value from spreadsheet (e.g., '1', '06')
}

export type FrequencyRecord = {
  id: string
  employeeId: string
  employeeName: string
  departmentNumber: string
  departmentName: string
  month: string
  daysWorked: number
  absences: number
  overtime: string // e.g., '50%'
  nightShift: string // e.g., '20%'
  daysData: DailyPunch[]
  status: 'pending' | 'calculated' | 'approved'
}

export type Audit = {
  id: string
  employeeId: string
  competence: string
  type: string
  expectedValue: number
  actualValue: number
  status: 'Divergente' | 'OK'
}

export type ProcessingLog = {
  id: string
  date: string
  action?: string
  details?: string
  files?: { name: string; type: string }[]
  type?: string
  status?: string
  fileName?: string
  totalRecords?: number
  records?: any[]
}

export type ESocialEvent = {
  id: string
  event: string
  description: string
  source: string
  timestamp: string
  status: string
}

export type Activity = {
  id: string
  title: string
  description: string
  timestamp: string
  icon: 'user' | 'file' | 'calendar' | 'heart' | 'alert'
}

export type Benefit = {
  id: string
  name: string
  status: string
}

export type BenefitPurchaseRecord = {
  id: string
  matricula: string
  employeeName: string
  category: string
  departmentCode?: string
  departmentName: string
  purchaseDate: string
  purchaseValue: number
  observacoes?: string
}
