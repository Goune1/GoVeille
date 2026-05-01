import { Badge } from '@/components/ui/Badge'
import { Card } from '@/components/ui/Card'
import type { Digest } from '@/types'

interface DigestCardProps {
  digest: Digest
}

function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function DigestCard({ digest }: DigestCardProps) {
  const preview = digest.content.slice(0, 200).replace(/[#*_]/g, '').trim()

  return (
    <Card className="animate-slide-up hover:border-[#333] transition-colors duration-200">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-[#e5e5e5]">
            {digest.articles_count} article{digest.articles_count > 1 ? 's' : ''} pertinent{digest.articles_count > 1 ? 's' : ''}
          </span>
          <div className="flex gap-1.5">
            {digest.sent_via.includes('email') && (
              <Badge variant="email">Email</Badge>
            )}
            {digest.sent_via.includes('telegram') && (
              <Badge variant="telegram">Telegram</Badge>
            )}
          </div>
        </div>
        <time className="text-xs text-[#9ca3af] shrink-0 capitalize">
          {formatDate(digest.sent_at)}
        </time>
      </div>

      <p className="text-sm text-[#9ca3af] leading-relaxed line-clamp-3">{preview}…</p>
    </Card>
  )
}
