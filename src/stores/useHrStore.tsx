import { create } from 'zustand'
import {
  Employee,
  FrequencyRecord,
  Audit,
  ProcessingLog,
  ESocialEvent,
  Activity,
  Benefit,
  BenefitPurchaseRecord,
  CustomerRule,
  Document,
  Report,
} from '@/lib/types'

interface HrState {
  employees: Employee[]
  frequencyRecords: FrequencyRecord[]
  frequencies: FrequencyRecord[] // Kept in sync for backward compatibility
  audits: Audit[]
  processingLogs: ProcessingLog[]
  eSocialEvents: ESocialEvent[]
  activities: Activity[]
  benefits: Benefit[]
  benefitPurchases: BenefitPurchaseRecord[]
  customerRules: CustomerRule[]
  documents: Document[]
  reports: Report[]
  isTestMode?: boolean

  toggleTestMode?: () => void
  setEmployees: (employees: Employee[]) => void
  addEmployee: (employee: Omit<Employee, 'id'>) => void
  addEmployees: (employees: Omit<Employee, 'id'>[]) => void
  updateEmployee: (id: string, data: Partial<Employee>) => void
  deleteEmployee: (id: string) => void
  deleteEmployees: (ids: string[]) => void

  setFrequencyRecords: (records: FrequencyRecord[]) => void
  addFrequencyRecords: (records: FrequencyRecord[]) => void
  updateFrequencyRecord: (id: string, data: Partial<FrequencyRecord>) => void
  deleteFrequencyRecords: (ids: string[]) => void
  updateFrequencyRecords: (ids: string[], data: Partial<FrequencyRecord>) => void
  calculateAllDays: () => void

  addProcessingLog: (log: Omit<ProcessingLog, 'id'>) => void
  addESocialEvent: (event: Omit<ESocialEvent, 'id'>) => void

  deleteBenefitPurchase: (id: string) => void
  importBenefitPurchases: (
    purchases: Omit<BenefitPurchaseRecord, 'id'>[],
    log: Omit<ProcessingLog, 'id'>,
    exactSync?: boolean,
  ) => void

  updateCustomerRule: (id: string, data: Partial<CustomerRule>) => void
  importCustomerRules: (rules: Partial<CustomerRule>[]) => { created: number; updated: number }
  importAuditData?: (data: any[]) => number
}

export const useHrStore = create<HrState>((set) => ({
  employees: [],
  frequencyRecords: [],
  frequencies: [],
  audits: [],
  processingLogs: [],
  eSocialEvents: [],
  activities: [],
  benefits: [],
  benefitPurchases: [],
  customerRules: [],
  documents: [],
  reports: [],
  isTestMode: false,

  toggleTestMode: () => set((state) => ({ isTestMode: !state.isTestMode })),

  setEmployees: (employees) => set({ employees }),

  addEmployee: (emp) =>
    set((state) => ({
      employees: [
        { ...emp, id: Math.random().toString(36).substring(7) } as Employee,
        ...state.employees,
      ],
    })),

  addEmployees: (emps) =>
    set((state) => ({
      employees: [
        ...emps.map((e) => ({ ...e, id: Math.random().toString(36).substring(7) }) as Employee),
        ...state.employees,
      ],
    })),

  updateEmployee: (id, data) =>
    set((state) => ({
      employees: state.employees.map((e) => (e.id === id ? { ...e, ...data } : e)),
    })),

  deleteEmployee: (id) =>
    set((state) => ({
      employees: state.employees.filter((e) => e.id !== id),
    })),

  deleteEmployees: (ids) =>
    set((state) => ({
      employees: state.employees.filter((e) => !ids.includes(e.id)),
    })),

  setFrequencyRecords: (records) => set({ frequencyRecords: records, frequencies: records }),

  addFrequencyRecords: (records) =>
    set((state) => ({
      frequencyRecords: [...state.frequencyRecords, ...records],
      frequencies: [...state.frequencies, ...records],
    })),

  updateFrequencyRecord: (id, data) =>
    set((state) => {
      const updated = state.frequencyRecords.map((r) => (r.id === id ? { ...r, ...data } : r))
      return { frequencyRecords: updated, frequencies: updated }
    }),

  deleteFrequencyRecords: (ids) =>
    set((state) => {
      const remaining = state.frequencyRecords.filter((r) => !ids.includes(r.id))
      return { frequencyRecords: remaining, frequencies: remaining }
    }),

  updateFrequencyRecords: (ids, data) =>
    set((state) => {
      const updated = state.frequencyRecords.map((r) =>
        ids.includes(r.id) ? { ...r, ...data } : r,
      )
      return { frequencyRecords: updated, frequencies: updated }
    }),

  calculateAllDays: () =>
    set((state) => {
      const updatedRecords = state.frequencyRecords.map((record) => {
        let validDaysCount = 0
        let absencesCount = 0

        if (record.daysData) {
          record.daysData.forEach((day) => {
            const hasPunches = day.punches && day.punches.length > 0
            const validValue = day.rawValue === '1' || day.rawValue === '06'

            if (validValue && hasPunches) {
              validDaysCount++
            } else if (day.status !== 'weekend' && day.status !== 'holiday') {
              absencesCount++
            }
          })
        }

        return {
          ...record,
          daysWorked: validDaysCount || record.daysWorked,
          absences: absencesCount || record.absences,
          status: 'calculated' as const,
        }
      })

      return { frequencyRecords: updatedRecords, frequencies: updatedRecords }
    }),

  addProcessingLog: (log) =>
    set((state) => ({
      processingLogs: [
        { ...log, id: Math.random().toString(36).substring(7) },
        ...state.processingLogs,
      ],
    })),

  addESocialEvent: (event) =>
    set((state) => ({
      eSocialEvents: [
        { ...event, id: Math.random().toString(36).substring(7) },
        ...state.eSocialEvents,
      ],
    })),

  deleteBenefitPurchase: (id) =>
    set((state) => ({
      benefitPurchases: state.benefitPurchases.filter((p) => p.id !== id),
    })),

  importBenefitPurchases: (purchases, log, exactSync) =>
    set((state) => {
      const newPurchases = purchases.map((p) => ({
        ...p,
        id: Math.random().toString(36).substring(7),
      }))

      return {
        benefitPurchases: exactSync ? newPurchases : [...newPurchases, ...state.benefitPurchases],
        processingLogs: [
          { ...log, id: Math.random().toString(36).substring(7) },
          ...state.processingLogs,
        ],
      }
    }),

  updateCustomerRule: (id, data) =>
    set((state) => ({
      customerRules: state.customerRules.map((r) => (r.id === id ? { ...r, ...data } : r)),
    })),

  importCustomerRules: (rules) => {
    let created = 0
    let updated = 0

    set((state) => {
      const newRules = [...state.customerRules]

      rules.forEach((rule) => {
        if (!rule['Nº DEPARTAMENTO']) return

        const existingIdx = newRules.findIndex(
          (r) => r['Nº DEPARTAMENTO'] === rule['Nº DEPARTAMENTO'],
        )

        if (existingIdx >= 0) {
          newRules[existingIdx] = { ...newRules[existingIdx], ...rule }
          updated++
        } else {
          newRules.push({
            ...rule,
            id: Math.random().toString(36).substring(7),
          } as CustomerRule)
          created++
        }
      })

      return { customerRules: newRules }
    })

    return { created, updated }
  },

  importAuditData: (data) => {
    let updatedCount = 0
    set((state) => {
      const newEmployees = [...state.employees]
      data.forEach((auditRow) => {
        const idx = newEmployees.findIndex((e) => e.matricula === auditRow.matricula)
        if (idx >= 0) {
          newEmployees[idx] = { ...newEmployees[idx], ...auditRow }
          updatedCount++
        }
      })
      return { employees: newEmployees }
    })
    return updatedCount
  },
}))

export default useHrStore
