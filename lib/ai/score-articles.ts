import OpenAI from 'openai'
import type { ScrapedArticle, ScoredArticle } from '@/types'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

const systemPrompt = `Tu es un assistant de veille informationnelle.
Pour chaque article fourni, évalue sa pertinence par rapport aux mots-clés donnés.
Réponds UNIQUEMENT avec un tableau JSON valide, sans markdown, sans texte avant ou après.
Format attendu : [{"pertinent": true/false, "score": 0.0-1.0, "resume": "1-2 phrases max"}]`

interface ScoreResult {
  pertinent: boolean
  score: number
  resume: string
}

function isScoreResult(val: unknown): val is ScoreResult {
  return (
    typeof val === 'object' &&
    val !== null &&
    'score' in val &&
    typeof (val as Record<string, unknown>).score === 'number'
  )
}

async function attemptScore(
  articles: ScrapedArticle[],
  keywords: string[]
): Promise<ScoreResult[]> {
  const userPrompt = `Mots-clés de veille : ${keywords.join(', ')}

Articles à évaluer :
${articles
  .map(
    (a, i) =>
      `${i}. Titre: ${a.title}\nExtrait: ${a.description?.slice(0, 300) || 'Non disponible'}`
  )
  .join('\n\n')}

Évalue la pertinence de chaque article par rapport aux mots-clés. Score 1.0 = très pertinent, 0.0 = hors sujet.`

  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.1,
    max_tokens: 1000,
  })

  const content = response.choices[0]?.message?.content ?? '[]'
  const parsed: unknown = JSON.parse(content)

  if (!Array.isArray(parsed)) throw new Error('Réponse invalide de l\'API')
  return parsed as ScoreResult[]
}

const FALLBACK: (article: ScrapedArticle) => ScoredArticle = (a) => ({
  ...a,
  pertinent: false,
  score: 0,
  resume: '',
})

export async function scoreArticles(
  articles: ScrapedArticle[],
  keywords: string[]
): Promise<ScoredArticle[]> {
  if (articles.length === 0) return []

  let results: ScoreResult[]

  try {
    results = await attemptScore(articles, keywords)
  } catch {
    await new Promise((r) => setTimeout(r, 1000))
    try {
      results = await attemptScore(articles, keywords)
    } catch {
      return articles.map(FALLBACK)
    }
  }

  if (!Array.isArray(results) || results.length !== articles.length) {
    return articles.map(FALLBACK)
  }

  return articles.map((article, i) => {
    const result = results[i]
    if (!isScoreResult(result)) return FALLBACK(article)

    return {
      ...article,
      pertinent: result.pertinent ?? result.score >= 0.6,
      score: result.score,
      resume: result.resume ?? '',
    }
  })
}
