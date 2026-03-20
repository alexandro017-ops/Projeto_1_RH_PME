import { create } from 'zustand'
import { Employee, FrequencyRecord } from '@/lib/types'

interface HrState {
  employees: Employee[]
  frequencyRecords: FrequencyRecord[]
  setEmployees: (employees: Employee[]) => void
  setFrequencyRecords: (records: FrequencyRecord[]) => void
  addFrequencyRecords: (records: FrequencyRecord[]) => void
  updateFrequencyRecord: (id: string, data: Partial<FrequencyRecord>) => void
  calculateAllDays: () => void
}

export const useHrStore = create<HrState>((set) => ({
  employees: [],
  frequencyRecords: [],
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
}))

export default useHrStore
