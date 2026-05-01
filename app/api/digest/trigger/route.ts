import { NextResponse } from 'next/server'
import { createClient, createServiceRoleClient } from '@/lib/supabase/server'
import { runDigestForUser } from '@/lib/pipeline/run-digest'
import type { Profile } from '@/types'

export const maxDuration = 120

export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const serviceClient = createServiceRoleClient()

  const { data: profile, error } = await serviceClient
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error || !profile) {
    return NextResponse.json({ error: 'Profil introuvable' }, { status: 404 })
  }

  try {
    const result = await runDigestForUser(profile as Profile, serviceClient)

    if (result.articlesCount === 0) {
      return NextResponse.json({
        message: 'Aucun article pertinent trouvé pour ce digest.',
        articlesCount: 0,
        sentVia: [],
      })
    }

    if (result.sentVia.length === 0) {
      return NextResponse.json({
        message: `${result.articlesCount} article(s) trouvé(s) mais aucun canal de notification configuré (vérifiez RESEND_API_KEY ou TELEGRAM_BOT_TOKEN).`,
        articlesCount: result.articlesCount,
        sentVia: [],
      })
    }

    return NextResponse.json({
      message: `Digest envoyé avec ${result.articlesCount} article(s) via ${result.sentVia.join(', ')}.`,
      articlesCount: result.articlesCount,
      sentVia: result.sentVia,
    })
  } catch (error) {
    console.error('[trigger] Erreur pipeline:', error)
    return NextResponse.json({ error: 'Erreur lors de la génération du digest' }, { status: 500 })
  }
}
