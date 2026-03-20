export type BenefitType = 'Diário' | 'Mensal'
export type DiscountType = 'Valor Fixo' | 'Percentual' | 'Percentual do Salário' | 'Valor'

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

  vtTipo?: BenefitType
  vtDiario?: number
  vtMensal?: number

  vrTipo?: BenefitType
  vrDiario?: number
  vrMensal?: number

  vaTipo?: BenefitType
  vaDiario?: number
  vaMensal?: number

  hasHealthPlan?: boolean
  healthPlan?: string
  healthPlanDiscountType?: DiscountType
  healthPlanDiscountValue?: number

  descontoVrVa?: number
  descontoPlanoSaude?: number
  emprestimos?: number
  fretado?: number
  descontoVtCalculado?: number

  avatarSeed: number
  gender: 'male' | 'female'

  purchaseDate?: string
  competence?: string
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
  departmentCode?: string
  departmentName: string
  purchaseDate: string
  purchaseValue: number
  observacoes?: string
  status?: string
  competence?: string
}

export type DailyFrequencyRecord = {
  id: string
  date: string
  batidas: string
  horasExtras: string
  horasTrabalhadas: string
  motivos: string
}

export type FrequencyRecord = {
  id: string
  employeeId: string
  matricula?: string
  departmentCode?: string
  departmentName?: string
  startDate: string
  endDate: string
  reason: string
  status: 'Pendente' | 'Aprovado' | 'Rejeitado'
  daysWorked: number
  workedDates?: string[]
  absenceDates?: string[]
  medicalCertificateDates?: string[]
  abonoDates?: string[]
  dailyRecords?: DailyFrequencyRecord[]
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

export type CustomerRule = {
  id: string
  'Nº DEPARTAMENTO': string
  NOME: string
  periodoPontoInicio?: number
  periodoPontoFim?: number
  planoSaudeTabela?: string
  planoSaudeTipoDesconto?: DiscountType
  vrAtivo?: boolean
  vrTipo?: BenefitType
  vrValorDiario?: number
  vrValorMensal?: number
  vrDias?: number
  vtAtivo?: boolean
  vtTipo?: BenefitType
  vtValorDiario?: number
  vtValorMensal?: number
  vtDias?: number
  [key: string]: any
}

export type ImportLogRecord = {
  matricula?: string
  departmentName?: string
  employeeName: string
  benefitType: string
  value: number
  competence?: string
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
