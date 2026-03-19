import React, { createContext, useContext, useState, ReactNode, useRef } from 'react'
import {
  Employee,
  Benefit,
  FrequencyRecord,
  Document,
  Activity,
  AuditRecord,
  ImportLog,
  ProcessingLog,
  ESocialEvent,
  BenefitPurchaseRecord,
} from '@/lib/types'

interface HrStoreState {
  isTestMode: boolean
  toggleTestMode: () => void
  employees: Employee[]
  benefits: Benefit[]
  frequencies: FrequencyRecord[]
  documents: Document[]
  activities: Activity[]
  audits: AuditRecord[]
  importLogs: ImportLog[]
  processingLogs: ProcessingLog[]
  eSocialEvents: ESocialEvent[]
  benefitPurchases: BenefitPurchaseRecord[]
  addEmployee: (emp: Omit<Employee, 'id' | 'avatarSeed' | 'gender'>) => void
  updateEmployee: (id: string, data: Partial<Employee>) => void
  deleteEmployee: (id: string) => void
  addFrequency: (freq: Omit<FrequencyRecord, 'id' | 'status'>) => void
  importEmployees: (data: Partial<Employee>[]) => { created: number; updated: number }
  addActivity: (activity: Omit<Activity, 'id'>) => void
  addBenefit: (benefit: Omit<Benefit, 'id'>) => void
  addImportLog: (log: Omit<ImportLog, 'id'>) => void
  addProcessingLog: (log: Omit<ProcessingLog, 'id'>) => void
  addESocialEvent: (event: Omit<ESocialEvent, 'id'>) => void
  importBenefitPurchases: (
    records: Omit<BenefitPurchaseRecord, 'id'>[],
    log: Omit<ImportLog, 'id'>,
  ) => void
}

const initialEmployees: Employee[] = [
  {
    id: '1',
    matricula: 'EMP-001',
    name: 'Ana Silva',
    cpf: '123.456.789-00',
    department: 'Tecnologia',
    deptCode: 'TEC-01',
    role: 'Desenvolvedora Frontend',
    status: 'Ativo',
    hireDate: '2023-01-15',
    salary: 6500.0,
    escala: '2ª A 6ª',
    vtDiario: 18.5,
    vrDiario: 45.0,
    healthPlan: 'Amil 400',
    healthPlanDiscountType: 'Percentual',
    healthPlanDiscountValue: 20,
    avatarSeed: 1,
    gender: 'female',
  },
  {
    id: '2',
    matricula: 'EMP-002',
    name: 'Carlos Souza',
    cpf: '098.765.432-11',
    department: 'Recursos Humanos',
    deptCode: 'RH-01',
    role: 'Gerente de RH',
    status: 'Ativo',
    hireDate: '2022-05-10',
    salary: 8200.0,
    escala: 'HIBRIDO - 3X',
    avatarSeed: 2,
    gender: 'male',
  },
  {
    id: '3',
    matricula: 'EMP-003',
    name: 'Mariana Costa',
    cpf: '456.789.123-22',
    department: 'Vendas',
    deptCode: 'VEN-02',
    role: 'Executiva de Contas',
    status: 'Inativo',
    hireDate: '2021-08-01',
    dismissalDate: '2024-01-20',
    salary: 5400.0,
    escala: '12x36',
    avatarSeed: 3,
    gender: 'female',
  },
  {
    id: '4',
    matricula: 'EMP-004',
    name: 'João Pedro',
    cpf: '321.654.987-33',
    department: 'Financeiro',
    deptCode: 'FIN-01',
    role: 'Analista Financeiro',
    status: 'Ativo',
    hireDate: new Date().toISOString().split('T')[0], // Simulate hired this month for proportional
    salary: 4800.0,
    vtDiario: 22.0,
    vrDiario: 50.0,
    healthPlan: 'SulAmérica',
    healthPlanDiscountType: 'Valor',
    healthPlanDiscountValue: 150.0,
    escala: '2ª A 6ª',
    avatarSeed: 4,
    gender: 'male',
  },
]

const initialBenefits: Benefit[] = [
  {
    id: '1',
    name: 'Plano de Saúde SulAmérica',
    description: 'Cobertura nacional enfermaria',
    value: 350.0,
    type: 'Saúde',
  },
  {
    id: '2',
    name: 'Vale Refeição Flash',
    description: 'R$ 45,00/dia útil',
    value: 990.0,
    type: 'Alimentação',
  },
  {
    id: '3',
    name: 'Vale Transporte',
    description: 'Desconto de 6% em folha',
    value: 250.0,
    type: 'Transporte',
  },
  {
    id: '4',
    name: 'Cartão Mobilidade',
    description: 'Uso flexível',
    value: 400.0,
    type: 'Mobilidade',
  },
]

const initialFrequencies: FrequencyRecord[] = [
  {
    id: '1',
    employeeId: '1',
    startDate: '2024-05-10',
    endDate: '2024-05-12',
    reason: 'Atestado Médico',
    status: 'Aprovado',
    daysWorked: 19,
  },
  {
    id: '2',
    employeeId: '4',
    startDate: '2024-06-01',
    endDate: '2024-06-15',
    reason: 'Férias',
    status: 'Pendente',
    daysWorked: 10,
  },
]

const initialDocuments: Document[] = [
  {
    id: '1',
    name: 'Manual do Colaborador.pdf',
    category: 'Políticas',
    uploadDate: '2024-01-10',
    size: '2.4 MB',
  },
]

const initialActivities: Activity[] = [
  {
    id: '1',
    title: 'Novo colaborador',
    description: 'João Pedro foi adicionado ao time.',
    timestamp: 'Há 2 horas',
    icon: 'user',
  },
]

const initialAudits: AuditRecord[] = [
  {
    id: 'a1',
    employeeId: '1',
    type: 'VT',
    expectedValue: 390.0,
    actualValue: 390.0,
    status: 'OK',
    competence: '05/2024',
  },
  {
    id: 'a2',
    employeeId: '4',
    type: 'VT',
    expectedValue: 288.0,
    actualValue: 250.0,
    status: 'Divergente',
    competence: '05/2024',
  },
]

const initialImportLogs: ImportLog[] = [
  {
    id: '1',
    date: '2024-05-20 14:30',
    type: 'Planilha de Benefícios - VR',
    fileName: 'beneficios_vr_maio.xlsx',
    status: 'Sucesso',
    totalRecords: 42,
    records: [
      { employeeName: 'Ana Silva', benefitType: 'VR Flash', value: 990.0, action: 'Atualizado' },
      { employeeName: 'Carlos Souza', benefitType: 'VR Flash', value: 990.0, action: 'Criado' },
    ],
  },
]

const initialProcessingLogs: ProcessingLog[] = [
  {
    id: '1',
    date: '2024-05-25 18:00',
    action: 'Fechamento Automático - Competência 05/2024',
    details: 'Processamento de folha concluído, validações de VT/VR confirmadas.',
    files: [
      { name: 'Relatorio_Fechamento_052024.pdf', type: 'PDF' },
      { name: 'Exportacao_Dominio_052024.txt', type: 'TXT' },
    ],
  },
]

const initialESocialEvents: ESocialEvent[] = [
  {
    id: 'e1',
    event: 'S-1200',
    description: 'Remuneração de Trabalhador vinculado ao RGPS',
    source: 'Motor de Integração / Folha',
    timestamp: '2024-05-25 18:02:14',
    status: 'Enviado',
  },
]

const HrContext = createContext<HrStoreState | null>(null)

export function HrProvider({ children }: { children: ReactNode }) {
  const [isTestMode, setIsTestMode] = useState(false)

  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [benefits, setBenefits] = useState<Benefit[]>(initialBenefits)
  const [frequencies, setFrequencies] = useState<FrequencyRecord[]>(initialFrequencies)
  const [documents] = useState<Document[]>(initialDocuments)
  const [activities, setActivities] = useState<Activity[]>(initialActivities)
  const [audits, setAudits] = useState<AuditRecord[]>(initialAudits)
  const [importLogs, setImportLogs] = useState<ImportLog[]>(initialImportLogs)
  const [processingLogs, setProcessingLogs] = useState<ProcessingLog[]>(initialProcessingLogs)
  const [eSocialEvents, setESocialEvents] = useState<ESocialEvent[]>(initialESocialEvents)
  const [benefitPurchases, setBenefitPurchases] = useState<BenefitPurchaseRecord[]>([])

  const prodDataRef = useRef<{
    employees: Employee[]
    benefits: Benefit[]
    frequencies: FrequencyRecord[]
    activities: Activity[]
    audits: AuditRecord[]
    importLogs: ImportLog[]
    processingLogs: ProcessingLog[]
    eSocialEvents: ESocialEvent[]
    benefitPurchases: BenefitPurchaseRecord[]
  } | null>(null)

  const toggleTestMode = () => {
    if (!isTestMode) {
      prodDataRef.current = {
        employees,
        benefits,
        frequencies,
        activities,
        audits,
        importLogs,
        processingLogs,
        eSocialEvents,
        benefitPurchases,
      }
      setIsTestMode(true)
    } else {
      const p = prodDataRef.current
      if (p) {
        setEmployees(p.employees)
        setBenefits(p.benefits)
        setFrequencies(p.frequencies)
        setActivities(p.activities)
        setAudits(p.audits)
        setImportLogs(p.importLogs)
        setProcessingLogs(p.processingLogs)
        setESocialEvents(p.eSocialEvents)
        setBenefitPurchases(p.benefitPurchases)
      }
      setIsTestMode(false)
    }
  }

  const addActivity = (act: Omit<Activity, 'id'>) => {
    setActivities((prev) => [{ ...act, id: Math.random().toString(36).substr(2, 9) }, ...prev])
  }

  const addEmployee = (emp: Omit<Employee, 'id' | 'avatarSeed' | 'gender'>) => {
    const newEmp: Employee = {
      ...emp,
      id: Math.random().toString(36).substr(2, 9),
      avatarSeed: Math.floor(Math.random() * 100),
      gender: Math.random() > 0.5 ? 'male' : 'female',
    }
    setEmployees((prev) => [newEmp, ...prev])
    addActivity({
      title: 'Novo colaborador',
      description: `${emp.name} cadastrado.`,
      timestamp: 'Agora',
      icon: 'user',
    })
  }

  const updateEmployee = (id: string, data: Partial<Employee>) => {
    setEmployees((prev) => prev.map((e) => (e.id === id ? ({ ...e, ...data } as Employee) : e)))
  }

  const deleteEmployee = (id: string) => {
    setEmployees((prev) => prev.filter((e) => e.id !== id))
    addActivity({
      title: 'Colaborador removido',
      description: `Um registro foi excluído.`,
      timestamp: 'Agora',
      icon: 'user',
    })
  }

  const importEmployees = (importedData: Partial<Employee>[]) => {
    let created = 0
    let updated = 0
    setEmployees((prev) => {
      const newEmployees = [...prev]
      importedData.forEach((data) => {
        if (!data.matricula) return
        const index = newEmployees.findIndex((e) => e.matricula === data.matricula)
        if (index >= 0) {
          newEmployees[index] = { ...newEmployees[index], ...data } as Employee
          updated++
        } else {
          if (!data.name) return
          newEmployees.push({
            id: Math.random().toString(36).substr(2, 9),
            matricula: data.matricula,
            name: data.name,
            department: data.department || 'Não especificado',
            role: data.role || 'Não especificado',
            cpf: data.cpf || '',
            hireDate: data.hireDate || new Date().toISOString().split('T')[0],
            salary: data.salary,
            status: data.dismissalDate ? 'Inativo' : 'Ativo',
            vtDiario: data.vtDiario,
            vrDiario: data.vrDiario,
            escala: data.escala || '2ª A 6ª',
            avatarSeed: Math.floor(Math.random() * 100),
            gender: Math.random() > 0.5 ? 'male' : 'female',
          } as Employee)
          created++
        }
      })
      return newEmployees
    })
    return { created, updated }
  }

  const addFrequency = (freq: Omit<FrequencyRecord, 'id' | 'status'>) => {
    const newFreq: FrequencyRecord = {
      ...freq,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pendente',
    }
    setFrequencies((prev) => [newFreq, ...prev])
    addActivity({
      title: 'Nova Frequência',
      description: `Lançamento de frequência registrado.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
  }

  const addBenefit = (benefit: Omit<Benefit, 'id'>) => {
    const newBen: Benefit = { ...benefit, id: Math.random().toString(36).substr(2, 9) }
    setBenefits((prev) => [...prev, newBen])
  }

  const addImportLog = (log: Omit<ImportLog, 'id'>) => {
    const newLog: ImportLog = { ...log, id: Math.random().toString(36).substr(2, 9) }
    setImportLogs((prev) => [newLog, ...prev])
  }

  const addProcessingLog = (log: Omit<ProcessingLog, 'id'>) => {
    const newLog: ProcessingLog = { ...log, id: Math.random().toString(36).substr(2, 9) }
    setProcessingLogs((prev) => [newLog, ...prev])
  }

  const addESocialEvent = (event: Omit<ESocialEvent, 'id'>) => {
    const newEvent: ESocialEvent = { ...event, id: Math.random().toString(36).substr(2, 9) }
    setESocialEvents((prev) => [newEvent, ...prev])
  }

  const importBenefitPurchases = (
    records: Omit<BenefitPurchaseRecord, 'id'>[],
    log: Omit<ImportLog, 'id'>,
  ) => {
    const newRecords = records.map((r) => ({ ...r, id: Math.random().toString(36).substr(2, 9) }))
    setBenefitPurchases((prev) => [...newRecords, ...prev])
    addImportLog(log)
    addActivity({
      title: 'Planilha de Benefícios Importada',
      description: `${records.length} registros processados.`,
      timestamp: 'Agora',
      icon: 'file',
    })
  }

  return (
    <HrContext.Provider
      value={{
        isTestMode,
        toggleTestMode,
        employees,
        benefits,
        frequencies,
        documents,
        activities,
        audits,
        importLogs,
        processingLogs,
        eSocialEvents,
        benefitPurchases,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addFrequency,
        importEmployees,
        addActivity,
        addBenefit,
        addImportLog,
        addProcessingLog,
        addESocialEvent,
        importBenefitPurchases,
      }}
    >
      {children}
    </HrContext.Provider>
  )
}

export default function useHrStore() {
  const context = useContext(HrContext)
  if (!context) throw new Error('useHrStore must be used within HrProvider')
  return context
}
