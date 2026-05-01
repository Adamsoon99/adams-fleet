import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const today = new Date().toISOString().split('T')[0]

  const { data: record } = await supabase
    .from('attendance')
    .select('id, clock_in, clock_out')
    .eq('driver_id', driverId)
    .eq('date', today)
    .single()

  if (!record?.clock_in) {
    return NextResponse.json({ error: 'Not clocked in yet' }, { status: 400 })
  }
  if (record.clock_out) {
    return NextResponse.json({ error: 'Already clocked out today' }, { status: 400 })
  }

  const now = new Date().toISOString()
  await supabase.from('attendance').update({ clock_out: now }).eq('id', record.id)

  return NextResponse.json({ ok: true, clock_out: now })
}
