import OpenAI from 'openai'

function getOpenAI() {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
}

export interface SuggestedSource {
  name: string
  url: string
  type: 'rss' | 'web'
  reason: string
  suggested_keywords: string[]
}

const systemPrompt = `Tu es un expert en veille informationnelle qui connaît les meilleures sources web (flux RSS et sites) sur tous les sujets.

Pour la requête de l'utilisateur, propose 8 à 12 sources de qualité.

RÈGLES CRITIQUES SUR LES URL :
- N'INVENTE JAMAIS d'URL. Si tu n'es pas sûr à 100% de l'existence exacte d'un flux RSS, utilise plutôt l'URL HTML de la page d'accueil/blog avec type="web".
- Beaucoup de sites majeurs N'ONT PAS de flux RSS public (OpenAI, Google AI, etc.) — pour ceux-là, mets type="web" avec l'URL HTML de leur blog (ex: https://openai.com/blog).
- Pour RSS : ne propose que des feeds que tu connais avec certitude (Hacker News, Le Monde, Wired, Ars Technica, blogs WordPress avec /feed/, Substack avec /feed, sites Hugo/Jekyll avec /index.xml ou /atom.xml).
- En cas de doute : choisis type="web" avec l'URL principale du site/blog plutôt qu'un feed inventé.

AUTRES RÈGLES :
- Uniquement des sources réelles et reconnues
- Privilégier les sites de référence du domaine, blogs d'experts, médias spécialisés
- Mélanger sources francophones et anglophones si pertinent
- Suggérer 2-4 mots-clés ciblés par source

Réponds UNIQUEMENT avec un JSON valide au format :
{
  "sources": [
    {
      "name": "Nom du site",
      "url": "https://exemple.com/feed.xml",
      "type": "rss",
      "reason": "Pourquoi cette source est pertinente (1 phrase)",
      "suggested_keywords": ["mot1", "mot2", "mot3"]
    }
  ]
}`

export async function discoverSources(query: string): Promise<SuggestedSource[]> {
  const response = await getOpenAI().chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: `Besoin de veille : ${query}` },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  })

  const content = response.choices[0]?.message?.content ?? '{"sources":[]}'
  const parsed: unknown = JSON.parse(content)

  if (
    typeof parsed !== 'object' ||
    parsed === null ||
    !('sources' in parsed) ||
    !Array.isArray((parsed as { sources: unknown }).sources)
  ) {
    return []
  }

  const sources = (parsed as { sources: unknown[] }).sources

  return sources.filter((s): s is SuggestedSource => {
    if (typeof s !== 'object' || s === null) return false
    const obj = s as Record<string, unknown>
    return (
      typeof obj.name === 'string' &&
      typeof obj.url === 'string' &&
      (obj.type === 'rss' || obj.type === 'web') &&
      typeof obj.reason === 'string' &&
      Array.isArray(obj.suggested_keywords)
    )
  })
}
