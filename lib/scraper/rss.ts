import Parser from 'rss-parser'
import { createHash } from 'crypto'
import type { ScrapedArticle } from '@/types'

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'VeilleAI/1.0 (RSS Reader)',
  },
})

export async function parseRSSFeed(
  url: string,
  sourceId: string,
  sourceName: string,
  keywords: string[]
): Promise<ScrapedArticle[]> {
  const feed = await parser.parseURL(url)

  return feed.items
    .slice(0, 20)
    .map((item) => {
      const articleUrl = item.link ?? item.guid ?? ''
      if (!articleUrl) return null

      const urlHash = createHash('sha256').update(articleUrl).digest('hex')
      const description = (
        item.contentSnippet ??
        item.summary ??
        item.content ??
        ''
      ).slice(0, 300)

      return {
        title: item.title ?? 'Sans titre',
        url: articleUrl,
        urlHash,
        description,
        sourceName,
        sourceId,
        keywords,
      } satisfies ScrapedArticle
    })
    .filter((a): a is ScrapedArticle => a !== null)
}
