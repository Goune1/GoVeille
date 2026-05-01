export interface Profile {
  id: string
  email: string
  telegram_chat_id: string | null
  notify_email: boolean
  notify_telegram: boolean
  digest_frequency: 'daily' | 'weekly'
  digest_hour: number
  created_at: string
}

export interface Source {
  id: string
  user_id: string
  name: string
  url: string
  type: 'rss' | 'web'
  keywords: string[]
  active: boolean
  last_fetched_at: string | null
  created_at: string
}

export interface SeenArticle {
  id: string
  source_id: string
  url_hash: string
  title: string | null
  seen_at: string
}

export interface Digest {
  id: string
  user_id: string
  content: string
  articles_count: number
  sent_via: string[]
  sent_at: string
}

export interface ConnectionToken {
  id: string
  user_id: string
  token: string
  expires_at: string
  created_at: string
}

export interface ScrapedArticle {
  title: string
  url: string
  urlHash: string
  description: string
  sourceName: string
  sourceId: string
  keywords: string[]
}

export interface ScoredArticle extends ScrapedArticle {
  pertinent: boolean
  score: number
  resume: string
}

export interface DigestArticle {
  title: string
  url: string
  resume: string
  sourceName: string
  score: number
}
