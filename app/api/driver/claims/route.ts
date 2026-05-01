import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { ALLOWANCE_RATES } from '@/lib/calculations'

export async function POST(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { type, date, note } = await req.json()

  if (!['meal', 'fuel', 'overnight'].includes(type)) {
    return NextResponse.json({ error: 'Invalid allowance type' }, { status: 400 })
  }

  const today = new Date().toISOString().split('T')[0]
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().split('T')[0]
  if (date !== today && date !== yesterday) {
    return NextResponse.json({ error: 'You can only claim for today or yesterday' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('allowance_claims').insert({
    driver_id: driverId,
    date,
    type,
    amount: ALLOWANCE_RATES[type],
    note: note?.trim() || null,
    status: 'pending',
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}

export async function GET(req: NextRequest) {
  const driverId = req.cookies.get('driver_id')?.value
  if (!driverId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const { data } = await supabase
    .from('allowance_claims')
    .select('*')
    .eq('driver_id', driverId)
    .order('date', { ascending: false })
    .limit(50)

  return NextResponse.json({ claims: data || [] })
}
