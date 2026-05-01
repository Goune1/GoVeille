import * as cheerio from 'cheerio'
import { createHash } from 'crypto'
import type { ScrapedArticle } from '@/types'

export async function scrapeWebPage(
  url: string,
  sourceId: string,
  sourceName: string,
  keywords: string[]
): Promise<ScrapedArticle[]> {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 10000)

  try {
    const response = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; VeilleAI/1.0)',
      },
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    const html = await response.text()
    const $ = cheerio.load(html)
    const articles: ScrapedArticle[] = []
    const baseOrigin = new URL(url).origin
    const seen = new Set<string>()

    $('a[href]').each((_, el) => {
      const href = $(el).attr('href') ?? ''
      const title = $(el).text().trim() || $(el).attr('title') || ''

      if (!title || title.length < 15) return

      let absoluteUrl: string
      try {
        absoluteUrl = new URL(href, baseOrigin).toString()
      } catch {
        return
      }

      if (!absoluteUrl.startsWith('http')) return
      if (seen.has(absoluteUrl)) return
      seen.add(absoluteUrl)

      const urlHash = createHash('sha256').update(absoluteUrl).digest('hex')
      const description = $(el).parent().text().trim().slice(0, 300)

      articles.push({
        title,
        url: absoluteUrl,
        urlHash,
        description,
        sourceName,
        sourceId,
        keywords,
      })
    })

    return articles.slice(0, 30)
  } finally {
    clearTimeout(timeout)
  }
}
