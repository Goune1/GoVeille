import { parseRSSFeed } from './rss'
import { scrapeWebPage } from './web'
import type { Source, ScrapedArticle } from '@/types'

export async function fetchSource(source: Source): Promise<ScrapedArticle[]> {
  try {
    if (source.type === 'rss') {
      return await parseRSSFeed(source.url, source.id, source.name, source.keywords)
    } else {
      return await scrapeWebPage(source.url, source.id, source.name, source.keywords)
    }
  } catch (error) {
    console.error(`[scraper] Erreur sur ${source.name} (${source.url}):`, error)
    return []
  }
}

export function filterByKeywords(
  articles: ScrapedArticle[],
  keywords: string[]
): ScrapedArticle[] {
  if (keywords.length === 0) return articles

  return articles.filter((article) => {
    const text = `${article.title} ${article.description}`.toLowerCase()
    return keywords.some((kw) => text.includes(kw.toLowerCase()))
  })
}
