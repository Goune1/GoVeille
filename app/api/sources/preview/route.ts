import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { parseRSSFeed } from '@/lib/scraper/rss'
import { scrapeWebPage } from '@/lib/scraper/web'
import { z } from 'zod'

const previewSchema = z.object({
  url: z.string().url(),
  type: z.enum(['rss', 'web']),
})

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const body: unknown = await request.json()
  const parsed = previewSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  try {
    const articles =
      parsed.data.type === 'rss'
        ? await parseRSSFeed(parsed.data.url, 'preview', 'Aperçu', [])
        : await scrapeWebPage(parsed.data.url, 'preview', 'Aperçu', [])

    return NextResponse.json({ articles: articles.slice(0, 3) })
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Erreur inconnue'
    return NextResponse.json(
      { error: `Impossible d'accéder à cette source : ${msg}` },
      { status: 422 }
    )
  }
}
