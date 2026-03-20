import { create } from 'zustand'
import {
  Employee,
  FrequencyRecord,
  Audit,
  ProcessingLog,
  ESocialEvent,
  Activity,
  Benefit,
} from '@/lib/types'

interface HrState {
  employees: Employee[]
  frequencyRecords: FrequencyRecord[]
  audits: Audit[]
  processingLogs: ProcessingLog[]
  eSocialEvents: ESocialEvent[]
  activities: Activity[]
  benefits: Benefit[]

  setEmployees: (employees: Employee[]) => void
  setFrequencyRecords: (records: FrequencyRecord[]) => void
  addFrequencyRecords: (records: FrequencyRecord[]) => void
  updateFrequencyRecord: (id: string, data: Partial<FrequencyRecord>) => void
  calculateAllDays: () => void

  addProcessingLog: (log: Omit<ProcessingLog, 'id'>) => void
  addESocialEvent: (event: Omit<ESocialEvent, 'id'>) => void
}

export const useHrStore = create<HrState>((set) => ({
  employees: [],
  frequencyRecords: [],
  audits: [],
  processingLogs: [],
  eSocialEvents: [],
  activities: [],
  benefits: [],

  setEmployees: (employees) => set({ employees }),

  // Hard-reset data on new imports as per Acceptance Criteria
  setFrequencyRecords: (records) => set({ frequencyRecords: records }),

  addFrequencyRecords: (records) =>
    set((state) => ({
      frequencyRecords: [...state.frequencyRecords, ...records],
    })),

  updateFrequencyRecord: (id, data) =>
    set((state) => ({
      frequencyRecords: state.frequencyRecords.map((r) => (r.id === id ? { ...r, ...data } : r)),
    })),

  // Strictly reads from imported data (daysData) with Double Layer Validation
  calculateAllDays: () =>
    set((state) => {
      const updatedRecords = state.frequencyRecords.map((record) => {
        let validDaysCount = 0
        let absencesCount = 0

        record.daysData.forEach((day) => {
          // Double Layer Validation: value is "1" or "06" AND has punches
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
          daysWorked: validDaysCount, // Literal count, ignores "06" as a multiplier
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
}))

export default useHrStore
