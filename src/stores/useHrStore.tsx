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
} from '@/lib/types'

interface HrState {
  employees: Employee[]
  frequencyRecords: FrequencyRecord[]
  audits: Audit[]
  processingLogs: ProcessingLog[]
  eSocialEvents: ESocialEvent[]
  activities: Activity[]
  benefits: Benefit[]
  benefitPurchases: BenefitPurchaseRecord[]
  customerRules: CustomerRule[]
  documents: Document[]

  setEmployees: (employees: Employee[]) => void
  setFrequencyRecords: (records: FrequencyRecord[]) => void
  addFrequencyRecords: (records: FrequencyRecord[]) => void
  updateFrequencyRecord: (id: string, data: Partial<FrequencyRecord>) => void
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
}

export const useHrStore = create<HrState>((set) => ({
  employees: [],
  frequencyRecords: [],
  audits: [],
  processingLogs: [],
  eSocialEvents: [],
  activities: [],
  benefits: [],
  benefitPurchases: [],
  customerRules: [],
  documents: [],

  setEmployees: (employees) => set({ employees }),

  setFrequencyRecords: (records) => set({ frequencyRecords: records }),

  addFrequencyRecords: (records) =>
    set((state) => ({
      frequencyRecords: [...state.frequencyRecords, ...records],
    })),

  updateFrequencyRecord: (id, data) =>
    set((state) => ({
      frequencyRecords: state.frequencyRecords.map((r) => (r.id === id ? { ...r, ...data } : r)),
    })),

  calculateAllDays: () =>
    set((state) => {
      const updatedRecords = state.frequencyRecords.map((record) => {
        let validDaysCount = 0
        let absencesCount = 0

        record.daysData.forEach((day) => {
          const hasPunches = day.punches && day.punches.length > 0
          const validValue = day.rawValue === '1' || day.rawValue === '06'

          if (validValue && hasPunches) {
            validDaysCount++
          } else if (day.status !== 'weekend' && day.status !== 'holiday') {
            absencesCount++
          }
        })

        return {
          ...record,
          daysWorked: validDaysCount,
          absences: absencesCount,
          status: 'calculated' as const,
        }
      })

      return { frequencyRecords: updatedRecords }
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
}))

export default useHrStore
