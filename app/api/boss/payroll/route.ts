import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { calcMonthlyPayroll } from '@/lib/calculations'

export async function GET(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const month = parseInt(searchParams.get('month') || String(new Date().getMonth() + 1))
  const year = parseInt(searchParams.get('year') || String(new Date().getFullYear()))

  const supabase = createAdminClient()
  const monthStr = String(month).padStart(2, '0')
  const nextMonth = month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`
  const start = `${year}-${monthStr}-01`

  const [{ data: drivers }, { data: attendance }, { data: claims }, { data: period }] = await Promise.all([
    supabase.from('drivers').select('id, name, base_salary').eq('is_active', true).order('name'),
    supabase.from('attendance').select('driver_id, clock_in, clock_out, is_public_holiday').gte('date', start).lt('date', nextMonth),
    supabase.from('allowance_claims').select('driver_id, amount').eq('status', 'approved').gte('date', start).lt('date', nextMonth),
    supabase.from('payroll_periods').select('*').eq('month', month).eq('year', year).single(),
  ])

  const payroll = (drivers || []).map(d => {
    const driverAtt = (attendance || []).filter(a => a.driver_id === d.id)
    const driverAllowances = (claims || []).filter(c => c.driver_id === d.id).reduce((s, c) => s + Number(c.amount), 0)
    const calc = calcMonthlyPayroll(Number(d.base_salary), driverAtt, driverAllowances)
    return { ...calc, driverId: d.id, driverName: d.name }
  })

  return NextResponse.json({ payroll, period: period || null, month, year })
}

export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { month, year, action } = await req.json()
  const supabase = createAdminClient()

  if (action === 'lock') {
    await supabase.from('payroll_periods').upsert({ month, year, locked_at: new Date().toISOString() }, { onConflict: 'month,year' })
  } else if (action === 'unlock') {
    await supabase.from('payroll_periods').upsert({ month, year, locked_at: null }, { onConflict: 'month,year' })
  }

  return NextResponse.json({ ok: true })
}
