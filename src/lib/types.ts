export type Employee = {
  id: string
  matricula: string
  name: string
  cpf: string
  department: string
  deptCode?: string
  role: string
  status: 'Ativo' | 'Inativo'
  hireDate: string
  dismissalDate?: string
  salary?: number
  escala?: string
  vtDiario?: number
  vrDiario?: number
  healthPlan?: string
  healthPlanDiscountType?: 'Valor' | 'Percentual'
  healthPlanDiscountValue?: number
  avatarSeed: number
  gender: 'male' | 'female'
}

export type Benefit = {
  id: string
  name: string
  description: string
  value: number
  type: 'Saúde' | 'Alimentação' | 'Transporte' | 'Outros' | 'Mobilidade'
}

export type BenefitPurchaseRecord = {
  id: string
  matricula: string
  employeeName: string
  category: string
  departmentCode: string
  departmentName: string
  purchaseDate: string
  purchaseValue: number
}

export type FrequencyRecord = {
  id: string
  employeeId: string
  startDate: string
  endDate: string
  reason: string
  status: 'Pendente' | 'Aprovado' | 'Rejeitado'
  daysWorked: number
}

export type Document = {
  id: string
  name: string
  category: string
  uploadDate: string
  size: string
}

export type Activity = {
  id: string
  title: string
  description: string
  timestamp: string
  icon: 'user' | 'file' | 'calendar' | 'heart' | 'alert'
}

export type AuditRecord = {
  id: string
  employeeId: string
  type: 'VT' | 'VR' | 'Empréstimos' | 'Plano de Saúde'
  expectedValue: number
  actualValue: number
  status: 'OK' | 'Divergente'
  competence: string
}

export type CustomerRule = Record<string, string>

export type ImportLogRecord = {
  employeeName: string
  benefitType: string
  value: number
  action?: 'Criado' | 'Atualizado'
}

export type ImportLog = {
  id: string
  date: string
  type: string
  status: 'Sucesso' | 'Erro'
  totalRecords: number
  fileName?: string
  records: ImportLogRecord[]
}

export type ProcessingLogFile = {
  name: string
  type: 'PDF' | 'CSV' | 'XLSX' | 'TXT'
  url?: string
}

export type ProcessingLog = {
  id: string
  date: string
  action: string
  details: string
  files: ProcessingLogFile[]
}

export type ESocialEvent = {
  id: string
  event: string
  description: string
  source: string
  timestamp: string
  status: 'Enviado' | 'Pendente' | 'Erro'
}
