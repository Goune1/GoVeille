import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'
import { runDigestForUser } from '@/lib/pipeline/run-digest'
import type { Profile } from '@/types'

export const maxDuration = 300

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('Authorization')
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const supabase = createServiceRoleClient()

  // Vercel Hobby limite à un cron quotidien — on traite tous les utilisateurs
  // ayant au moins un canal de notification activé.
  const { data: profiles, error } = await supabase
    .from('profiles')
    .select('*')
    .or('notify_email.eq.true,notify_telegram.eq.true')

  if (error || !profiles) {
    return NextResponse.json({ error: 'Erreur lors de la récupération des profils' }, { status: 500 })
  }

  const results = await Promise.allSettled(
    (profiles as Profile[]).map((profile) => runDigestForUser(profile, supabase))
  )

  const succeeded = results.filter((r) => r.status === 'fulfilled').length
  const failed = results.filter((r) => r.status === 'rejected').length

  console.log(`[cron] Daily digest — ${profiles.length} utilisateurs — ${succeeded} OK, ${failed} erreurs`)

  return NextResponse.json({
    processed: profiles.length,
    succeeded,
    failed,
  })
}
