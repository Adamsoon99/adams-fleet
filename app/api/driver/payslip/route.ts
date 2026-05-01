import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { calcMonthlyPayroll } from '@/lib/calculations'

export async function GET(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1))
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()))

  const supabase = createAdminClient()
  const monthStr = String(month).padStart(2, '0')
  const nextMonth = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`

  const [{ data: driver }, { data: attendance }, { data: claims }] = await Promise.all([
    supabase.from('drivers').select('name, base_salary').eq('id', driverId).single(),
    supabase.from('attendance').select('clock_in, clock_out, is_public_holiday')
      .eq('driver_id', driverId)
      .gte('date', `${year}-${monthStr}-01`)
      .lt('date', nextMonth),
    supabase.from('allowance_claims').select('amount')
      .eq('driver_id', driverId)
      .eq('status', 'approved')
      .gte('date', `${year}-${monthStr}-01`)
      .lt('date', nextMonth),
  ])

  if (!driver) return NextResponse.json({ error: 'Driver not found' }, { status: 404 })

  const totalAllowances = (claims || []).reduce((sum, c) => sum + Number(c.amount), 0)
  const payslip = calcMonthlyPayroll(Number(driver.base_salary), attendance || [], totalAllowances)

  return NextResponse.json({ driverName: driver.name, payslip: { ...payslip, month, year } })
}
