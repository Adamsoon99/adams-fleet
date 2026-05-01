import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase-admin'
import { verifyPin } from '@/lib/pin'

export async function POST(req: NextRequest) {
  const { phone, pin } = await req.json()

  if (!phone || !pin) {
    return NextResponse.json({ error: 'Phone and PIN required' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data: driver } = await supabase
    .from('drivers')
    .select('id, name, pin_hash, is_active')
    .eq('phone', phone.trim())
    .single()

  if (!driver || !driver.is_active) {
    return NextResponse.json({ error: 'Invalid phone or PIN' }, { status: 401 })
  }

  if (!verifyPin(pin, driver.pin_hash)) {
    return NextResponse.json({ error: 'Invalid phone or PIN' }, { status: 401 })
  }

  const res = NextResponse.json({ ok: true, name: driver.name })
  res.cookies.set('driver_id', driver.id, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  })
  return res
}
