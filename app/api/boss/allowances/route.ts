import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase-server'
import { createAdminClient } from '@/lib/supabase-admin'

export async function GET(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status') || 'pending'

  const supabase = createAdminClient()
  const { data } = await supabase
    .from('allowance_claims')
    .select('*, drivers(name)')
    .eq('status', status)
    .order('created_at', { ascending: false })
    .limit(100)

  return NextResponse.json({ claims: data || [] })
}

export async function PATCH(req: NextRequest) {
  const supabaseAuth = await createClient()
  const { data: { user } } = await supabaseAuth.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id, status, rejection_reason } = await req.json()
  if (!['approved', 'rejected'].includes(status)) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
  }

  const supabase = createAdminClient()
  await supabase.from('allowance_claims').update({ status, rejection_reason: rejection_reason || null }).eq('id', id)

  return NextResponse.json({ ok: true })
}
