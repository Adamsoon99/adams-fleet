import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'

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

  const [{ data: drivers }, { data: attendance }] = await Promise.all([
    supabase.from('drivers').select('id, name').eq('is_active', true).order('name'),
    supabase.from('attendance').select('*')
      .gte('date', `${year}-${monthStr}-01`)
      .lt('date', nextMonth),
  ])

  return NextResponse.json({ drivers: drivers || [], attendance: attendance || [] })
}

export async function POST(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { driver_id, date, clock_in, clock_out, is_public_holiday } = await req.json()

  const supabase = createAdminClient()
  const { data: existing } = await supabase
    .from('attendance')
    .select('id')
    .eq('driver_id', driver_id)
    .eq('date', date)
    .single()

  const record = { driver_id, date, clock_in, clock_out, is_public_holiday: !!is_public_holiday, manual_edit: true }

  if (existing) {
    await supabase.from('attendance').update(record).eq('id', existing.id)
  } else {
    await supabase.from('attendance').insert(record)
  }

  return NextResponse.json({ ok: true })
}
