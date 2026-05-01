import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: existing } = await supabase
    .from('attendance')
    .select('id, clock_in')
    .eq('driver_id', driverId)
    .eq('date', today)
    .single()

  if (existing?.clock_in) {
    return NextResponse.json({ error: 'Already clocked in today' }, { status: 400 })
  }

  const now = new Date().toISOString()

  if (existing) {
    await supabase.from('attendance').update({ clock_in: now }).eq('id', existing.id)
  } else {
    await supabase.from('attendance').insert({ driver_id: driverId, date: today, clock_in: now })
  }

  return NextResponse.json({ ok: true, clock_in: now })
}
