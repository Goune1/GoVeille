import type { SupabaseClient } from '@supabase/supabase-js'
import { fetchSource, filterByKeywords } from '@/lib/scraper'
import { scoreArticles } from '@/lib/ai/score-articles'
import { generateDigest } from '@/lib/ai/generate-digest'
import { sendDigestEmail, isEmailConfigured } from '@/lib/notifications/email'
import { sendTelegramDigest, isTelegramConfigured } from '@/lib/notifications/telegram'
import type { Profile, Source, ScoredArticle } from '@/types'

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function runDigestForUser(
  profile: Profile,
  supabase: SupabaseClient
): Promise<{ articlesCount: number; sentVia: string[] }> {
  // 1. Récupérer les sources actives
  const { data: sources, error: sourcesError } = await supabase
    .from('sources')
    .select('*')
    .eq('user_id', profile.id)
    .eq('active', true)

  if (sourcesError || !sources || sources.length === 0) {
    console.log(`[pipeline] Aucune source active pour ${profile.id}`)
    return { articlesCount: 0, sentVia: [] }
  }

  const allKeywords = [...new Set((sources as Source[]).flatMap((s) => s.keywords))]
  const relevantArticles: ScoredArticle[] = []

  // 2. Traiter chaque source
  for (const source of sources as Source[]) {
    try {
      const articles = await fetchSource(source)

      if (articles.length === 0) {
        await sleep(500)
        continue
      }

      // Filtrer les articles déjà vus
      const hashes = articles.map((a) => a.urlHash)
      const { data: seenRows } = await supabase
        .from('seen_articles')
        .select('url_hash')
        .eq('source_id', source.id)
        .in('url_hash', hashes)

      const seenHashes = new Set(
        (seenRows ?? []).map((r: { url_hash: string }) => r.url_hash)
      )
      const newArticles = articles.filter((a) => !seenHashes.has(a.urlHash))

      // Filtrer par mots-clés AVANT appel IA
      const keywordFiltered = filterByKeywords(newArticles, source.keywords)

      // Marquer tous les nouveaux articles comme vus
      if (newArticles.length > 0) {
        await supabase.from('seen_articles').upsert(
          newArticles.map((a) => ({
            source_id: source.id,
            url_hash: a.urlHash,
            title: a.title,
          })),
          { onConflict: 'source_id,url_hash', ignoreDuplicates: true }
        )
      }

      if (keywordFiltered.length > 0) {
        const scored = await scoreArticles(keywordFiltered, source.keywords)
        const pertinent = scored.filter((a) => a.score >= 0.6)
        relevantArticles.push(...pertinent)
      }

      // Mettre à jour last_fetched_at
      await supabase
        .from('sources')
        .update({ last_fetched_at: new Date().toISOString() })
        .eq('id', source.id)

      await sleep(500)
    } catch (error) {
      console.error(`[pipeline] Erreur source ${source.id}:`, error)
    }
  }

  if (relevantArticles.length === 0) {
    console.log(`[pipeline] Aucun article pertinent pour ${profile.id}`)
    return { articlesCount: 0, sentVia: [] }
  }

  // 3. Générer les digests
  const sentVia: string[] = []
  let digestContent = ''

  // Email
  if (profile.notify_email) {
    if (!isEmailConfigured()) {
      console.warn(`[pipeline] Email demandé mais RESEND_API_KEY/RESEND_FROM_EMAIL absent — canal sauté`)
    } else {
      try {
        const emailDigest = await generateDigest(relevantArticles, allKeywords, 'email')
        if (emailDigest) {
          await sendDigestEmail(profile.email, emailDigest, relevantArticles.length)
          sentVia.push('email')
          digestContent = emailDigest
        }
      } catch (error) {
        console.error(`[pipeline] Erreur email pour ${profile.id}:`, error)
      }
    }
  }

  // Telegram
  if (profile.notify_telegram && profile.telegram_chat_id) {
    if (!isTelegramConfigured()) {
      console.warn(`[pipeline] Telegram demandé mais TELEGRAM_BOT_TOKEN absent — canal sauté`)
    } else {
      try {
        const telegramDigest = await generateDigest(relevantArticles, allKeywords, 'telegram')
        if (telegramDigest) {
          await sendTelegramDigest(profile.telegram_chat_id, telegramDigest)
          sentVia.push('telegram')
          if (!digestContent) digestContent = telegramDigest
        }
      } catch (error) {
        console.error(`[pipeline] Erreur Telegram pour ${profile.id}:`, error)
      }
    }
  }

  // 4. Sauvegarder le digest
  if (digestContent && sentVia.length > 0) {
    await supabase.from('digests').insert({
      user_id: profile.id,
      content: digestContent,
      articles_count: relevantArticles.length,
      sent_via: sentVia,
    })
  }

  return { articlesCount: relevantArticles.length, sentVia }
}
