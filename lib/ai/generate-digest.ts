import OpenAI from 'openai'
import type { ScoredArticle } from '@/types'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

const systemPrompt = `Tu es un assistant de veille qui rédige des digests clairs et utiles.
Tu rédiges en français, avec un ton informatif et synthétique.
Tu structures le digest de manière lisible pour un email ou un message Telegram.`

export async function generateDigest(
  articles: ScoredArticle[],
  keywords: string[],
  format: 'email' | 'telegram'
): Promise<string> {
  const sorted = [...articles].sort((a, b) => b.score - a.score)

  const articlesText = sorted
    .map((a) => `- ${a.title}\n  ${a.resume}\n  Source : ${a.sourceName} | ${a.url}`)
    .join('\n\n')

  const formatInstruction =
    format === 'email'
      ? 'Format email : utilise des sections claires avec des titres ##'
      : 'Format Telegram : utilise le markdown Telegram (gras avec *, italique avec _), pas de HTML'

  const userPrompt = `Voici les articles pertinents détectés aujourd'hui pour la veille de cet utilisateur.
Thèmes surveillés : ${keywords.join(', ')}

Articles :
${articlesText}

Rédige un digest synthétique en français :
1. Une intro de 1-2 phrases résumant l'essentiel du jour
2. Les articles classés par pertinence, chacun avec titre, résumé enrichi (2-3 phrases) et lien
3. Une conclusion optionnelle si un événement majeur se dégage

${formatInstruction}`

  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 2000,
  })

  return response.choices[0]?.message?.content ?? ''
}
