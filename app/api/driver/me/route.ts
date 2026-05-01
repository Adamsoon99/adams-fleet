import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function GET(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()

  const [{ data: driver }, { data: todayAtt }, { data: monthAtt }, { data: pendingClaims }] =
    await Promise.all([
      supabase.from('drivers').select('id, name, base_salary').eq('id', driverId).single(),
      supabase.from('attendance').select('clock_in, clock_out').eq('driver_id', driverId).eq('date', today).single(),
      supabase.from('attendance').select('clock_in, clock_out, is_public_holiday')
        .eq('driver_id', driverId)
        .gte('date', `${year}-${String(month).padStart(2, '0')}-01`)
        .lt('date', month === 12 ? `${year + 1}-01-01` : `${year}-${String(month + 1).padStart(2, '0')}-01`),
      supabase.from('allowance_claims').select('id', { count: 'exact' })
        .eq('driver_id', driverId)
        .eq('status', 'pending'),
    ])

  if (!driver) return NextResponse.json({ error: 'Driver not found' }, { status: 404 })

  let otHours = 0
  for (const row of monthAtt || []) {
    if (row.clock_in && row.clock_out) {
      const hours = (new Date(row.clock_out).getTime() - new Date(row.clock_in).getTime()) / 3_600_000
      otHours += Math.max(0, hours - 8)
    }
  }

  return NextResponse.json({
    driver,
    today: { clock_in: todayAtt?.clock_in ?? null, clock_out: todayAtt?.clock_out ?? null },
    summary: {
      daysWorked: (monthAtt || []).filter(r => r.clock_in).length,
      otHours: parseFloat(otHours.toFixed(1)),
      pendingClaims: pendingClaims?.length ?? 0,
    },
  })
}
