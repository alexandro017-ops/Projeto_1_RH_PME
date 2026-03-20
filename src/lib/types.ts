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
