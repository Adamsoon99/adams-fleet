import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function GET(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]
  const now = new Date()
  const month = now.getMonth() + 1
  const year = now.getFullYear()
  const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December']

  const [{ data: allDrivers }, { data: todayAtt }, { count: pendingCount }] = await Promise.all([
    supabase.from('drivers').select('id, name').eq('is_active', true),
    supabase.from('attendance').select('driver_id').eq('date', today).not('clock_in', 'is', null),
    supabase.from('allowance_claims').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
  ])

  const clockedInIds = new Set((todayAtt || []).map(a => a.driver_id))
  const notClockedIn = (allDrivers || []).filter(d => !clockedInIds.has(d.id)).map(d => d.name)

  return NextResponse.json({
    totalDrivers: allDrivers?.length ?? 0,
    clockedInToday: clockedInIds.size,
    notClockedIn,
    pendingAllowances: pendingCount ?? 0,
    currentMonth: `${MONTHS[month - 1]} ${year}`,
  })
}
