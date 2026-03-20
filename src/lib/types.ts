export type Employee = {
  id: string
  name: string
  role: string
  department: string
  status: 'Ativo' | 'Inativo' | 'Férias' | 'Afastado'
  admissionDate: string
  email?: string
  phone?: string
  [key: string]: any
}

export type DailyPunch = {
  date: string
  status: 'present' | 'absent' | 'weekend' | 'holiday'
  punches: string[]
  rawValue: string
}

export type FrequencyRecord = {
  id: string
  matricula?: string
  nome?: string
  cpf?: string
  cargo?: string
  centroDeCusto?: string
  codigoInterno?: string
  codigoCentroCusto?: string
  dataAdmissao?: string
  dataDemissao?: string
  dataNascimento?: string
  departamento?: string
  departmentName?: string
  periodoPonto?: string
  filial?: string
  localizacao?: string
  pis?: string
  regimeTrabalho?: string
  atraso?: string
  afastamentos?: string
  afastamentosDias?: string
  batidas?: string
  dia?: string
  entrada1?: string
  entrada2?: string
  entrada3?: string
  entrada4?: string
  escala?: string
  expediente?: string
  horasExtras?: string
  horasPrevistas?: string
  horasTrabalhadas?: string
  horasTrabalhadasDias?: string
  motivos?: string
  saida1?: string
  saida2?: string
  saida3?: string
  saida4?: string

  // Legacy fields to maintain backwards compatibility
  employeeId?: string
  employeeName?: string
  departmentNumber?: string
  month?: string
  daysWorked?: number
  absences?: number
  overtime?: string
  nightShift?: string
  daysData?: DailyPunch[]
  status?: 'pending' | 'calculated' | 'approved' | string
  reason?: string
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

export type CustomerRule = {
  id: string
  'Nº DEPARTAMENTO'?: string
  NOME?: string
  periodoPontoInicio?: number
  periodoPontoFim?: number
  planoSaudeTabela?: string
  planoSaudeTipoDesconto?: string
  vrAtivo?: boolean
  vrTipo?: string
  vrValorMensal?: number
  vrValorDiario?: number
  vrDias?: number
  vtAtivo?: boolean
  vtTipo?: string
  vtValorMensal?: number
  vtValorDiario?: number
  vtDias?: number
  [key: string]: any
}

export type Document = {
  id: string
  name: string
  category: string
  uploadDate: string
  size: string
}

export type Report = {
  id: string
  name: string
  type: string
  createdAt: string
  data?: any[]
}
