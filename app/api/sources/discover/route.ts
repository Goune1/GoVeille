import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { discoverSources, type SuggestedSource } from '@/lib/ai/discover-sources'
import { z } from 'zod'

export const maxDuration = 90

const discoverSchema = z.object({
  query: z.string().min(5, 'Décrivez votre besoin en au moins 5 caractères').max(500),
})

async function validateUrl(source: SuggestedSource): Promise<SuggestedSource | null> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 6000)

  try {
    const response = await fetch(source.url, {
      method: 'GET',
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; VeilleAI-Validator/1.0)',
        Accept:
          source.type === 'rss'
            ? 'application/rss+xml, application/atom+xml, application/xml, text/xml, */*'
            : 'text/html, */*',
      },
      redirect: 'follow',
    })

    if (!response.ok) return null

    if (source.type === 'rss') {
      const text = await response.text()
      const lower = text.slice(0, 2000).toLowerCase()
      const looksLikeFeed =
        lower.includes('<rss') || lower.includes('<feed') || lower.includes('<channel')
      if (!looksLikeFeed) return null
    }

    return source
  } catch {
    return null
  } finally {
    clearTimeout(timeout)
  }
}

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ error: 'Non autorisé' }, { status: 401 })
  }

  const body: unknown = await request.json()
  const parsed = discoverSchema.safeParse(body)

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
  }

  try {
    const suggestions = await discoverSources(parsed.data.query)

    // Valider les URLs en parallèle, ne retourner que celles qui répondent vraiment
    const validated = await Promise.all(suggestions.map(validateUrl))
    const valid = validated.filter((s): s is SuggestedSource => s !== null)

    return NextResponse.json({
      suggestions: valid,
      filtered: suggestions.length - valid.length,
    })
  } catch (error) {
    console.error('[discover] Erreur IA:', error)
    return NextResponse.json(
      { error: 'Impossible de générer des suggestions pour le moment' },
      { status: 500 }
    )
  }
}
