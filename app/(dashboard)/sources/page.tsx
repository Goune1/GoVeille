import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { SourceList } from '@/components/sources/SourceList'
import { Button } from '@/components/ui/Button'
import type { Source } from '@/types'

export default async function SourcesPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data } = await supabase
    .from('sources')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const sources = (data ?? []) as Source[]

  return (
    <div>
      <Header
        title="Sources de veille"
        description={`${sources.length} source${sources.length > 1 ? 's' : ''} configurée${sources.length > 1 ? 's' : ''}`}
        action={
          <>
            <Link href="/sources/discover">
              <Button variant="secondary">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
                </svg>
                Découvrir avec l&apos;IA
              </Button>
            </Link>
            <Link href="/sources/new">
              <Button>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="5" x2="12" y2="19" />
                  <line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Ajouter manuellement
              </Button>
            </Link>
          </>
        }
      />

      <SourceList initialSources={sources} />
    </div>
  )
}
