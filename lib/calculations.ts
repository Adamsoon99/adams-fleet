export const WORKING_HOURS_PER_DAY = 8
export const WORKING_DAYS_PER_MONTH = 26
export const WORKING_HOURS_PER_MONTH = WORKING_HOURS_PER_DAY * WORKING_DAYS_PER_MONTH // 208
export const OT_MULTIPLIER = 1.5
export const PH_MULTIPLIER = 2.0
export const MAX_OT_HOURS_PER_MONTH = 104

export const ALLOWANCE_RATES: Record<string, number> = {
  meal: 15,
  fuel: 50,
  overnight: 80,
}

export function getHourlyRate(baseSalary: number): number {
  return baseSalary / WORKING_HOURS_PER_MONTH
}

export function calcHoursWorked(clockIn: string, clockOut: string): number {
  const diff = new Date(clockOut).getTime() - new Date(clockIn).getTime()
  return Math.max(0, diff / 3_600_000)
}

export function calcOTHours(hoursWorked: number): number {
  return Math.max(0, hoursWorked - WORKING_HOURS_PER_DAY)
}

export function calcDailyPay(baseSalary: number, hoursWorked: number, isPublicHoliday: boolean) {
  const hourlyRate = getHourlyRate(baseSalary)
  const regularHours = Math.min(hoursWorked, WORKING_HOURS_PER_DAY)
  const otHours = calcOTHours(hoursWorked)

  if (isPublicHoliday) {
    return {
      regularPay: regularHours * hourlyRate * PH_MULTIPLIER,
      otPay: otHours * hourlyRate * PH_MULTIPLIER,
    }
  }
  return {
    regularPay: regularHours * hourlyRate,
    otPay: otHours * hourlyRate * OT_MULTIPLIER,
  }
}

export interface AttendanceRow {
  clock_in: string | null
  clock_out: string | null
  is_public_holiday: boolean
}

export function calcMonthlyPayroll(
  baseSalary: number,
  attendance: AttendanceRow[],
  approvedAllowances: number,
) {
  let totalOTPay = 0
  let totalOTHours = 0
  let daysWorked = 0

  for (const row of attendance) {
    if (!row.clock_in || !row.clock_out) continue
    daysWorked++
    const hours = calcHoursWorked(row.clock_in, row.clock_out)
    const { otPay } = calcDailyPay(baseSalary, hours, row.is_public_holiday)
    totalOTPay += otPay
    totalOTHours += calcOTHours(hours)
  }

  const otHoursCapped = Math.min(totalOTHours, MAX_OT_HOURS_PER_MONTH)
  const dailyRate = baseSalary / WORKING_DAYS_PER_MONTH
  const absentDays = Math.max(0, WORKING_DAYS_PER_MONTH - daysWorked)
  const absentDeduction = absentDays * dailyRate

  return {
    baseSalary,
    daysWorked,
    otHours: parseFloat(otHoursCapped.toFixed(2)),
    otPay: parseFloat(totalOTPay.toFixed(2)),
    allowances: parseFloat(approvedAllowances.toFixed(2)),
    absentDays,
    absentDeduction: parseFloat(absentDeduction.toFixed(2)),
    total: parseFloat((baseSalary + totalOTPay + approvedAllowances - absentDeduction).toFixed(2)),
  }
}
