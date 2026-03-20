import React, { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react'
import {
  Employee,
  Benefit,
  FrequencyRecord,
  Document,
  Activity,
  AuditRecord,
  ImportLog,
  ImportLogRecord,
  ProcessingLog,
  ESocialEvent,
  BenefitPurchaseRecord,
  CustomerRule,
} from '@/lib/types'
import { calculateProportionalSalary } from '@/lib/utils'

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
  customerRules: CustomerRule[]
  addEmployee: (emp: Omit<Employee, 'id' | 'avatarSeed' | 'gender'>) => void
  updateEmployee: (id: string, data: Partial<Employee>) => void
  deleteEmployee: (id: string) => void
  addFrequency: (freq: Omit<FrequencyRecord, 'id' | 'status'>) => void
  updateFrequency: (id: string, data: Partial<FrequencyRecord>) => void
  deleteFrequency: (id: string) => void
  deleteFrequencies: (ids: string[]) => void
  importFrequencies: (data: Partial<FrequencyRecord>[]) => { created: number; updated: number }
  importEmployees: (
    data: Partial<Employee>[],
    exactSync?: boolean,
  ) => { created: number; updated: number; deleted: number }
  addActivity: (activity: Omit<Activity, 'id'>) => void
  addBenefit: (benefit: Omit<Benefit, 'id'>) => void
  addImportLog: (log: Omit<ImportLog, 'id'>) => void
  deleteImportLog: (id: string) => void
  addProcessingLog: (log: Omit<ProcessingLog, 'id'>) => void
  addESocialEvent: (event: Omit<ESocialEvent, 'id'>) => void
  importBenefitPurchases: (
    records: Omit<BenefitPurchaseRecord, 'id'>[],
    log: Omit<ImportLog, 'id'>,
    exactSync?: boolean,
  ) => void
  deleteBenefitPurchase: (id: string) => void
  updateCustomerRule: (id: string, data: Partial<CustomerRule>) => void
  importAuditData: (data: Partial<Employee>[]) => number
  importCustomerRules: (data: Partial<CustomerRule>[]) => { created: number; updated: number }
}

const initialEmployees: Employee[] = [
  {
    id: '1',
    matricula: 'EMP-001',
    name: 'Ana Silva',
    cpf: '123.456.789-00',
    department: 'Tecnologia',
    deptCode: '429',
    role: 'Desenvolvedora Frontend',
    status: 'Ativo',
    hireDate: '2023-01-15',
    salary: 6500.0,
    escala: '2ª A 6ª',
    vtTipo: 'Diário',
    vtDiario: 18.5,
    vrTipo: 'Diário',
    vrDiario: 45.0,
    hasHealthPlan: true,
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
    deptCode: '22401001',
    role: 'Gerente de RH',
    status: 'Ativo',
    hireDate: '2022-05-10',
    salary: 8200.0,
    escala: 'HIBRIDO - 3X',
    vtTipo: 'Mensal',
    vtMensal: 250,
    hasHealthPlan: false,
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
    deptCode: '429',
    role: 'Desenvolvedora Frontend',
    status: 'Ativo',
    hireDate: '2024-03-18',
    salary: 4800.0,
    vtTipo: 'Diário',
    vtDiario: 22.0,
    vrTipo: 'Diário',
    vrDiario: 50.0,
    hasHealthPlan: true,
    healthPlan: 'SulAmérica',
    healthPlanDiscountType: 'Valor',
    healthPlanDiscountValue: 150.0,
    escala: '2ª A 6ª',
    avatarSeed: 4,
    gender: 'male',
  },
]

const initialCustomerRules: CustomerRule[] = [
  {
    id: 'cr1',
    'Nº DEPARTAMENTO': '429',
    NOME: 'AET BRASIL SERVICOS MARITIMOS LTDA',
    periodoPontoInicio: 10,
    periodoPontoFim: 9,
    planoSaudeTabela: 'Tabela Padrão Amil',
    planoSaudeTipoDesconto: 'Percentual do Salário',
    vrAtivo: true,
    vrTipo: 'Diário',
    vrValorDiario: 45.0,
    vrDias: 22,
    'HORAS EXTRAS': '80%',
    'REGRA HORAS EXTRAS': 'SIM',
  },
  {
    id: 'cr2',
    'Nº DEPARTAMENTO': '22401001',
    NOME: 'ALEA VIVO',
    periodoPontoInicio: 15,
    periodoPontoFim: 14,
    planoSaudeTabela: 'Tabela Executiva',
    planoSaudeTipoDesconto: 'Valor Fixo',
    vrAtivo: true,
    vrTipo: 'Mensal',
    vrValorMensal: 850.0,
    'HORAS EXTRAS': '60%',
    'REGRA HORAS EXTRAS': 'NÃO',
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
]

const initialFrequencies: FrequencyRecord[] = [
  {
    id: '1',
    employeeId: '1',
    matricula: 'EMP-001',
    departmentCode: '429',
    departmentName: 'Tecnologia',
    startDate: '2024-05-01',
    endDate: '2024-05-31',
    reason: 'Trabalho Regular',
    status: 'Aprovado',
    daysWorked: 20,
    workedDates: ['2024-05-02', '2024-05-03'],
    absenceDates: ['2024-05-04'],
    medicalCertificateDates: [],
    abonoDates: [],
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
]

const initialImportLogs: ImportLog[] = [
  {
    id: '1',
    date: '2024-05-20 14:30',
    type: 'Planilha de Benefícios - VR',
    fileName: 'beneficios_vr_maio.xlsx',
    status: 'Sucesso',
    totalRecords: 42,
    records: [],
  },
]

const initialProcessingLogs: ProcessingLog[] = [
  {
    id: '1',
    date: '2024-05-25 18:00',
    action: 'Fechamento Automático - 05/2024',
    details: 'Processamento concluído.',
    files: [{ name: 'Relatorio.pdf', type: 'PDF' }],
  },
]

const initialESocialEvents: ESocialEvent[] = [
  {
    id: 'e1',
    event: 'S-1200',
    description: 'Remuneração Trabalhador',
    source: 'Folha',
    timestamp: '2024-05-25 18:02:14',
    status: 'Enviado',
  },
]

const getLocal = <T,>(key: string, def: T): T => {
  try {
    const saved = localStorage.getItem(key)
    if (saved) return JSON.parse(saved)
  } catch (e) {
    console.warn(`Failed to parse local storage for ${key}`, e)
  }
  return def
}

const HrContext = createContext<HrStoreState | null>(null)

export function HrProvider({ children }: { children: ReactNode }) {
  const [isTestMode, setIsTestMode] = useState(false)

  const [employees, setEmployees] = useState<Employee[]>(() =>
    getLocal('rh_employees', initialEmployees),
  )
  const [benefits, setBenefits] = useState<Benefit[]>(() =>
    getLocal('rh_benefits', initialBenefits),
  )
  const [frequencies, setFrequencies] = useState<FrequencyRecord[]>(() =>
    getLocal('rh_frequencies', initialFrequencies),
  )
  const [documents, setDocuments] = useState<Document[]>(() =>
    getLocal('rh_documents', initialDocuments),
  )
  const [activities, setActivities] = useState<Activity[]>(() =>
    getLocal('rh_activities', initialActivities),
  )
  const [audits, setAudits] = useState<AuditRecord[]>(() => getLocal('rh_audits', initialAudits))
  const [importLogs, setImportLogs] = useState<ImportLog[]>(() =>
    getLocal('rh_importLogs', initialImportLogs),
  )
  const [processingLogs, setProcessingLogs] = useState<ProcessingLog[]>(() =>
    getLocal('rh_processingLogs', initialProcessingLogs),
  )
  const [eSocialEvents, setESocialEvents] = useState<ESocialEvent[]>(() =>
    getLocal('rh_eSocialEvents', initialESocialEvents),
  )
  const [customerRules, setCustomerRules] = useState<CustomerRule[]>(() =>
    getLocal('rh_customerRules', initialCustomerRules),
  )
  const [benefitPurchases, setBenefitPurchases] = useState<BenefitPurchaseRecord[]>(() =>
    getLocal('rh_benefit_purchases', []),
  )

  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_employees', JSON.stringify(employees))
  }, [employees, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_benefits', JSON.stringify(benefits))
  }, [benefits, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_frequencies', JSON.stringify(frequencies))
  }, [frequencies, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_documents', JSON.stringify(documents))
  }, [documents, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_activities', JSON.stringify(activities))
  }, [activities, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_audits', JSON.stringify(audits))
  }, [audits, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_importLogs', JSON.stringify(importLogs))
  }, [importLogs, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_processingLogs', JSON.stringify(processingLogs))
  }, [processingLogs, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_eSocialEvents', JSON.stringify(eSocialEvents))
  }, [eSocialEvents, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_customerRules', JSON.stringify(customerRules))
  }, [customerRules, isTestMode])
  useEffect(() => {
    if (!isTestMode) localStorage.setItem('rh_benefit_purchases', JSON.stringify(benefitPurchases))
  }, [benefitPurchases, isTestMode])

  const prodDataRef = useRef<any>(null)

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
        customerRules,
      }
      setIsTestMode(true)
    } else {
      if (prodDataRef.current) {
        setEmployees(prodDataRef.current.employees)
        setBenefits(prodDataRef.current.benefits)
        setFrequencies(prodDataRef.current.frequencies)
        setActivities(prodDataRef.current.activities)
        setAudits(prodDataRef.current.audits)
        setImportLogs(prodDataRef.current.importLogs)
        setProcessingLogs(prodDataRef.current.processingLogs)
        setESocialEvents(prodDataRef.current.eSocialEvents)
        setBenefitPurchases(prodDataRef.current.benefitPurchases)
        setCustomerRules(prodDataRef.current.customerRules)
      }
      setIsTestMode(false)
    }
  }

  const addActivity = (act: Omit<Activity, 'id'>) =>
    setActivities((prev) => [{ ...act, id: Math.random().toString(36).substr(2, 9) }, ...prev])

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

  const updateEmployee = (id: string, data: Partial<Employee>) =>
    setEmployees((prev) => prev.map((e) => (e.id === id ? ({ ...e, ...data } as Employee) : e)))

  const deleteEmployee = (id: string) => setEmployees((prev) => prev.filter((e) => e.id !== id))

  const importEmployees = (importedData: Partial<Employee>[], exactSync?: boolean) => {
    let created = 0,
      updated = 0,
      deleted = 0

    setEmployees((prev) => {
      let newEmployees = [...prev]
      const importedMatriculas = new Set(importedData.map((d) => d.matricula).filter(Boolean))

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
            deptCode: data.deptCode,
            role: data.role || 'Não especificado',
            cpf: data.cpf || '',
            hireDate: data.hireDate || new Date().toISOString().split('T')[0],
            salary: data.salary || 0,
            status: data.status || 'Ativo',
            vtDiario: data.vtDiario,
            vrDiario: data.vrDiario,
            escala: data.escala || '',
            purchaseDate: data.purchaseDate,
            competence: data.competence,
            avatarSeed: Math.floor(Math.random() * 100),
            gender: Math.random() > 0.5 ? 'male' : 'female',
          } as Employee)
          created++
        }
      })

      if (exactSync) {
        const toKeep = newEmployees.filter((e) => importedMatriculas.has(e.matricula))
        deleted = newEmployees.length - toKeep.length
        newEmployees = toKeep
      }

      return newEmployees
    })
    return { created, updated, deleted }
  }

  const importAuditData = (importedData: Partial<Employee>[]) => {
    let updated = 0
    const recordsLog: ImportLogRecord[] = []

    setEmployees((prev) => {
      const newEmployees = [...prev]
      importedData.forEach((data) => {
        if (!data.matricula) return
        const index = newEmployees.findIndex((e) => e.matricula === data.matricula)
        if (index >= 0) {
          const emp = newEmployees[index]
          const baseSalary = emp.salary || 0
          const propSalary = calculateProportionalSalary(baseSalary, emp.hireDate)
          const cap6 = propSalary * 0.06

          const empPurchases = benefitPurchases.filter((p) => p.matricula === emp.matricula)
          let vtPurchase = empPurchases
            .filter((p) => p.category.toLowerCase().includes('transporte'))
            .reduce((a, b) => a + Math.abs(b.purchaseValue), 0)
          if (empPurchases.length === 0) {
            vtPurchase = emp.vtTipo === 'Mensal' ? emp.vtMensal || 0 : (emp.vtDiario || 0) * 22
          }

          const finalDiscountVT = Math.min(vtPurchase, cap6)

          const updatePayload: Partial<Employee> = {}
          if (data.descontoVrVa !== undefined) updatePayload.descontoVrVa = data.descontoVrVa
          if (data.descontoPlanoSaude !== undefined)
            updatePayload.descontoPlanoSaude = data.descontoPlanoSaude
          if (data.emprestimos !== undefined) updatePayload.emprestimos = data.emprestimos
          if (data.fretado !== undefined) updatePayload.fretado = data.fretado

          newEmployees[index] = {
            ...emp,
            ...updatePayload,
            descontoVtCalculado: finalDiscountVT,
          }
          updated++

          recordsLog.push({
            employeeName: emp.name,
            matricula: emp.matricula,
            departmentName: emp.department,
            benefitType: 'Múltiplos (Auditoria)',
            value: finalDiscountVT,
            action: 'Atualizado',
          })
        }
      })
      return newEmployees
    })

    if (updated > 0) {
      addImportLog({
        id: Math.random().toString(36).substr(2, 9),
        date: new Date().toLocaleString('pt-BR'),
        type: 'Planilha de Integração & Auditoria',
        status: 'Sucesso',
        totalRecords: updated,
        fileName: 'auditoria_import.xlsx',
        records: recordsLog,
      })
    }

    return updated
  }

  const importCustomerRules = (importedData: Partial<CustomerRule>[]) => {
    let created = 0,
      updated = 0
    setCustomerRules((prev) => {
      const newRules = [...prev]
      importedData.forEach((data) => {
        if (!data['Nº DEPARTAMENTO']) return
        const index = newRules.findIndex((r) => r['Nº DEPARTAMENTO'] === data['Nº DEPARTAMENTO'])
        if (index >= 0) {
          newRules[index] = { ...newRules[index], ...data }
          updated++
        } else {
          newRules.push({
            id: Math.random().toString(36).substr(2, 9),
            ...data,
          } as CustomerRule)
          created++
        }
      })
      return newRules
    })
    return { created, updated }
  }

  const addFrequency = (freq: Omit<FrequencyRecord, 'id' | 'status'>) => {
    setFrequencies((prev) => [
      { ...freq, id: Math.random().toString(36).substr(2, 9), status: 'Pendente' },
      ...prev,
    ])
    addActivity({
      title: 'Nova Frequência',
      description: `Lançamento de frequência registrado.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
  }

  const updateFrequency = (id: string, data: Partial<FrequencyRecord>) => {
    setFrequencies((prev) => prev.map((f) => (f.id === id ? { ...f, ...data } : f)))
    addActivity({
      title: 'Frequência Atualizada',
      description: `Registro de frequência modificado.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
  }

  const deleteFrequency = (id: string) => {
    setFrequencies((prev) => prev.filter((f) => f.id !== id))
    addActivity({
      title: 'Frequência Removida',
      description: `Registro de frequência excluído do sistema.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
  }

  const deleteFrequencies = (ids: string[]) => {
    setFrequencies((prev) => prev.filter((f) => !ids.includes(f.id)))
    addActivity({
      title: 'Exclusão em Lote',
      description: `${ids.length} registros de frequência foram excluídos.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
  }

  const importFrequencies = (importedData: Partial<FrequencyRecord>[]) => {
    let created = 0,
      updated = 0
    setFrequencies((prev) => {
      const newFrequencies = [...prev]
      importedData.forEach((data) => {
        if (!data.startDate || !data.employeeId) return

        const inDate = new Date(data.startDate)
        const inMonth = inDate.getMonth()
        const inYear = inDate.getFullYear()

        // Clean-Reset mechanism: Find ALL existing records for this employee in this specific month
        const indicesToRemove: number[] = []
        newFrequencies.forEach((f, i) => {
          if (f.employeeId === data.employeeId && f.startDate) {
            const fDate = new Date(f.startDate)
            if (fDate.getMonth() === inMonth && fDate.getFullYear() === inYear) {
              indicesToRemove.push(i)
            }
          }
        })

        if (indicesToRemove.length > 0) {
          // Strictly overwrite the first match to completely replace old ghost dailyRecords
          const mainIndex = indicesToRemove[0]
          newFrequencies[mainIndex] = {
            ...data,
            id: newFrequencies[mainIndex].id,
            status: data.status || newFrequencies[mainIndex].status || 'Aprovado',
          } as FrequencyRecord
          updated++

          // Purge any redundant records for this same month completely
          for (let i = indicesToRemove.length - 1; i > 0; i--) {
            newFrequencies.splice(indicesToRemove[i], 1)
          }
        } else {
          newFrequencies.push({
            ...data,
            id: Math.random().toString(36).substr(2, 9),
            status: data.status || 'Aprovado',
          } as FrequencyRecord)
          created++
        }
      })
      return newFrequencies
    })
    addActivity({
      title: 'Frequências Importadas',
      description: `${created} novos registros, ${updated} atualizados.`,
      timestamp: 'Agora',
      icon: 'calendar',
    })
    return { created, updated }
  }

  const addBenefit = (benefit: Omit<Benefit, 'id'>) =>
    setBenefits((prev) => [...prev, { ...benefit, id: Math.random().toString(36).substr(2, 9) }])

  const addImportLog = (log: Omit<ImportLog, 'id'>) =>
    setImportLogs((prev) => [{ ...log, id: Math.random().toString(36).substr(2, 9) }, ...prev])

  const deleteImportLog = (id: string) => setImportLogs((prev) => prev.filter((l) => l.id !== id))

  const addProcessingLog = (log: Omit<ProcessingLog, 'id'>) =>
    setProcessingLogs((prev) => [{ ...log, id: Math.random().toString(36).substr(2, 9) }, ...prev])

  const addESocialEvent = (event: Omit<ESocialEvent, 'id'>) =>
    setESocialEvents((prev) => [{ ...event, id: Math.random().toString(36).substr(2, 9) }, ...prev])

  const importBenefitPurchases = (
    records: Omit<BenefitPurchaseRecord, 'id'>[],
    log: Omit<ImportLog, 'id'>,
    exactSync?: boolean,
  ) => {
    setEmployees((prev) => {
      const newEmps = [...prev]
      const empMap = new Map(newEmps.map((e) => [e.matricula, e]))

      records.forEach((r) => {
        if (!empMap.has(r.matricula)) {
          const newEmp: Employee = {
            id: Math.random().toString(36).substr(2, 9),
            matricula: r.matricula,
            name: r.employeeName || `Colaborador ${r.matricula}`,
            department: r.departmentName || 'Não especificado',
            deptCode: r.departmentCode,
            cpf: '',
            role: 'Não especificado',
            status: 'Ativo',
            hireDate: r.purchaseDate || new Date().toISOString().split('T')[0],
            avatarSeed: Math.floor(Math.random() * 100),
            gender: Math.random() > 0.5 ? 'male' : 'female',
          }
          empMap.set(r.matricula, newEmp)
          newEmps.push(newEmp)
        }
      })

      return newEmps
    })

    setBenefitPurchases((prev) => {
      if (exactSync) {
        const importedCompetences = new Set(records.map((r) => r.competence).filter(Boolean))
        const filteredPrev = prev.filter((p) => !importedCompetences.has(p.competence))

        const newRecords = records.map((r) => ({
          ...r,
          id: Math.random().toString(36).substring(2, 9),
          status: r.status || 'Processado',
        }))

        return [...newRecords, ...filteredPrev]
      }

      const existingSet = new Set(
        prev.map(
          (p) =>
            `${p.matricula}-${p.category}-${p.purchaseDate}-${p.competence}-${p.purchaseValue}`,
        ),
      )

      const newRecords: BenefitPurchaseRecord[] = []

      records.forEach((record) => {
        const key = `${record.matricula}-${record.category}-${record.purchaseDate}-${record.competence}-${record.purchaseValue}`
        if (!existingSet.has(key)) {
          newRecords.push({
            ...record,
            id: Math.random().toString(36).substring(2, 9),
            status: record.status || 'Processado',
          })
          existingSet.add(key)
        }
      })

      return [...newRecords.reverse(), ...prev]
    })

    addImportLog({ ...log, id: Math.random().toString(36).substr(2, 9) })
    addActivity({
      title: 'Planilha de Benefícios',
      description: `${records.length} registros processados e armazenados com sucesso.`,
      timestamp: 'Agora',
      icon: 'file',
    })
  }

  const deleteBenefitPurchase = (id: string) => {
    setBenefitPurchases((prev) => prev.filter((p) => p.id !== id))
  }

  const updateCustomerRule = (id: string, data: Partial<CustomerRule>) => {
    setCustomerRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...data } : r)))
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
        customerRules,
        addEmployee,
        updateEmployee,
        deleteEmployee,
        addFrequency,
        updateFrequency,
        deleteFrequency,
        deleteFrequencies,
        importFrequencies,
        importEmployees,
        addActivity,
        addBenefit,
        addImportLog,
        deleteImportLog,
        addProcessingLog,
        addESocialEvent,
        importBenefitPurchases,
        deleteBenefitPurchase,
        updateCustomerRule,
        importAuditData,
        importCustomerRules,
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
