import React, { createContext, useContext, useState, ReactNode } from 'react'
import { Employee, Benefit, Absence, Document, Activity } from '@/lib/types'

interface HrStoreState {
  employees: Employee[]
  benefits: Benefit[]
  absences: Absence[]
  documents: Document[]
  activities: Activity[]
  addEmployee: (emp: Omit<Employee, 'id' | 'avatarSeed' | 'gender'>) => void
  addAbsence: (abs: Omit<Absence, 'id' | 'status'>) => void
  importEmployees: (data: Partial<Employee>[]) => { created: number; updated: number }
}

const initialEmployees: Employee[] = [
  {
    id: '1',
    matricula: 'EMP-001',
    name: 'Ana Silva',
    cpf: '123.456.789-00',
    department: 'Tecnologia',
    role: 'Desenvolvedora Frontend',
    status: 'Ativo',
    hireDate: '2023-01-15',
    escala: 'Seg a Sex (9h às 18h)',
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
    role: 'Gerente de RH',
    status: 'Ativo',
    hireDate: '2022-05-10',
    avatarSeed: 2,
    gender: 'male',
  },
  {
    id: '3',
    matricula: 'EMP-003',
    name: 'Mariana Costa',
    cpf: '456.789.123-22',
    department: 'Vendas',
    role: 'Executiva de Contas',
    status: 'Inativo',
    hireDate: '2021-08-01',
    dismissalDate: '2024-01-20',
    avatarSeed: 3,
    gender: 'female',
  },
  {
    id: '4',
    matricula: 'EMP-004',
    name: 'João Pedro',
    cpf: '321.654.987-33',
    department: 'Financeiro',
    role: 'Analista Financeiro',
    status: 'Ativo',
    hireDate: '2023-11-20',
    vtDiario: 22.0,
    vrDiario: 50.0,
    healthPlan: 'SulAmérica',
    healthPlanDiscountType: 'Valor',
    healthPlanDiscountValue: 150.0,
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
]

const initialAbsences: Absence[] = [
  {
    id: '1',
    employeeId: '1',
    startDate: '2024-05-10',
    endDate: '2024-05-12',
    reason: 'Atestado Médico',
    status: 'Aprovado',
  },
  {
    id: '2',
    employeeId: '4',
    startDate: '2024-06-01',
    endDate: '2024-06-15',
    reason: 'Férias',
    status: 'Pendente',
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
  {
    id: '2',
    name: 'Código de Ética.pdf',
    category: 'Compliance',
    uploadDate: '2024-02-15',
    size: '1.1 MB',
  },
]

const initialActivities: Activity[] = [
  {
    id: '1',
    title: 'Novo colaborador',
    description: 'João Pedro foi adicionado ao time Financeiro.',
    timestamp: 'Há 2 horas',
    icon: 'user',
  },
  {
    id: '2',
    title: 'Novo documento',
    description: 'Código de Ética.pdf atualizado.',
    timestamp: 'Há 5 horas',
    icon: 'file',
  },
  {
    id: '3',
    title: 'Ausência aprovada',
    description: 'Férias de Carlos Souza aprovadas.',
    timestamp: 'Ontem',
    icon: 'calendar',
  },
]

const HrContext = createContext<HrStoreState | null>(null)

export function HrProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees)
  const [benefits] = useState<Benefit[]>(initialBenefits)
  const [absences, setAbsences] = useState<Absence[]>(initialAbsences)
  const [documents] = useState<Document[]>(initialDocuments)
  const [activities, setActivities] = useState<Activity[]>(initialActivities)

  const addEmployee = (emp: Omit<Employee, 'id' | 'avatarSeed' | 'gender'>) => {
    const newEmp: Employee = {
      ...emp,
      id: Math.random().toString(36).substr(2, 9),
      avatarSeed: Math.floor(Math.random() * 100),
      gender: Math.random() > 0.5 ? 'male' : 'female',
    }
    setEmployees((prev) => [newEmp, ...prev])
    setActivities((prev) => [
      {
        id: Math.random().toString(),
        title: 'Novo colaborador',
        description: `${emp.name} cadastrado.`,
        timestamp: 'Agora',
        icon: 'user',
      },
      ...prev,
    ])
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
          if (!data.name || !data.department || !data.cpf || !data.hireDate) return
          newEmployees.push({
            ...data,
            id: Math.random().toString(36).substr(2, 9),
            status: data.dismissalDate ? 'Inativo' : 'Ativo',
            avatarSeed: Math.floor(Math.random() * 100),
            gender: Math.random() > 0.5 ? 'male' : 'female',
            role: data.role || 'Não especificado',
          } as Employee)
          created++
        }
      })
      return newEmployees
    })

    if (created > 0 || updated > 0) {
      setActivities((prev) => [
        {
          id: Math.random().toString(),
          title: 'Importação concluída',
          description: `${created} criados e ${updated} atualizados.`,
          timestamp: 'Agora',
          icon: 'file',
        },
        ...prev,
      ])
    }
    return { created, updated }
  }

  const addAbsence = (abs: Omit<Absence, 'id' | 'status'>) => {
    const newAbs: Absence = {
      ...abs,
      id: Math.random().toString(36).substr(2, 9),
      status: 'Pendente',
    }
    setAbsences((prev) => [newAbs, ...prev])
  }

  return (
    <HrContext.Provider
      value={{
        employees,
        benefits,
        absences,
        documents,
        activities,
        addEmployee,
        addAbsence,
        importEmployees,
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
