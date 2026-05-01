import { NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase/server'
import { randomBytes } from 'crypto'

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const token = randomBytes(4).toString('hex').toUpperCase()
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString()

  const serviceClient = createServiceRoleClient()

  // Supprimer les anciens tokens de cet utilisateur
  await serviceClient.from('connection_tokens').delete().eq('user_id', user.id)

  const { error } = await serviceClient.from('connection_tokens').insert({
    user_id: user.id,
    token,
    expires_at: expiresAt,
  })

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ token, expiresAt })
}
