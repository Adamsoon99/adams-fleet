import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'
import { hashPin } from '@/lib/pin'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const body = await req.json()
  const update: Record<string, unknown> = {}

  if (body.name !== undefined) update.name = body.name.trim()
  if (body.phone !== undefined) update.phone = body.phone.trim()
  if (body.base_salary !== undefined) update.base_salary = parseFloat(body.base_salary)
  if (body.is_active !== undefined) update.is_active = body.is_active
  if (body.pin) {
    if (!/^\d{4}$/.test(body.pin)) return NextResponse.json({ error: 'PIN must be 4 digits' }, { status: 400 })
    update.pin_hash = hashPin(body.pin)
  }

  const supabase = createAdminClient()
  const { error } = await supabase.from('drivers').update(update).eq('id', id)
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })

  return NextResponse.json({ ok: true })
}
