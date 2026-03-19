/* General utility functions (exposes cn) */
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merges multiple class names into a single string
 * @param inputs - Array of class names
 * @returns Merged class names
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Calculates proportional salary based on admission date and days in the month
 * Formula: (Total Salary / Days in Current Month) * Days Worked
 */
export function calculateProportionalSalary(
  salary: number,
  hireDateStr: string,
  refDate: Date = new Date(),
): number {
  if (!salary || !hireDateStr) return salary || 0

  const year = refDate.getFullYear()
  const month = refDate.getMonth()
  const hireDate = new Date(hireDateStr)

  if (hireDate.getFullYear() === year && hireDate.getMonth() === month) {
    const parts = hireDateStr.split('-')
    const admissionDay = parseInt(parts[2], 10)

    const daysInMonth = new Date(year, month + 1, 0).getDate()
    const daysWorked = daysInMonth - admissionDay + 1

    return (salary / daysInMonth) * daysWorked
  }

  return salary
}

/**
 * Robust CSV Line Parser
 * Handles cells enclosed in quotes containing the separator.
 */
export function parseCSVLine(text: string, sep: string): string[] {
  const result: string[] = []
  let cell = ''
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const char = text[i]
    if (char === '"' && text[i + 1] === '"') {
      cell += '"'
      i++
    } else if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === sep && !inQuotes) {
      result.push(cell.trim())
      cell = ''
    } else {
      cell += char
    }
  }
  result.push(cell.trim())
  return result
}
