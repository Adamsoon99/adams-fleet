import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { hashPin } from '@/lib/pin'

async function requireBoss() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return user
}

export async function GET() {
  const user = await requireBoss()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const supabase = createAdminClient()
  const { data } = await supabase
    .from('drivers')
    .select('id, name, phone, base_salary, is_active')
    .order('name')

  return NextResponse.json({ drivers: data || [] })
}

export async function POST(req: NextRequest) {
  const user = await requireBoss()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { name, phone, pin, base_salary } = await req.json()

  if (!name || !phone || !pin || !base_salary) {
    return NextResponse.json({ error: 'All fields required' }, { status: 400 })
  }
  if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
    return NextResponse.json({ error: 'PIN must be exactly 4 digits' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('drivers').insert({
    name: name.trim(),
    phone: phone.trim(),
    pin_hash: hashPin(pin),
    base_salary: parseFloat(base_salary),
  })

  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
