import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Header } from '@/components/layout/Header'
import { DigestCard } from '@/components/digest/DigestCard'
import { TriggerButton } from './TriggerButton'
import type { Digest } from '@/types'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [digestsResult, sourcesResult] = await Promise.all([
    supabase
      .from('digests')
      .select('*')
      .eq('user_id', user.id)
      .order('sent_at', { ascending: false })
      .limit(10),
    supabase
      .from('sources')
      .select('id, active')
      .eq('user_id', user.id),
  ])

  const digests = (digestsResult.data ?? []) as Digest[]
  const sources = sourcesResult.data ?? []
  const activeSources = sources.filter((s: { active: boolean }) => s.active).length

  return (
    <div>
      <Header
        title="Tableau de bord"
        description="Aperçu de votre activité de veille"
        action={<TriggerButton />}
      />

      {/* Statistiques */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-5">
          <p className="text-xs text-[#9ca3af] mb-1">Sources actives</p>
          <p className="text-2xl font-bold text-[#e5e5e5]">{activeSources}</p>
          <p className="text-xs text-[#555] mt-1">sur {sources.length} configurée{sources.length > 1 ? 's' : ''}</p>
        </div>
        <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-5">
          <p className="text-xs text-[#9ca3af] mb-1">Digests envoyés</p>
          <p className="text-2xl font-bold text-[#e5e5e5]">{digests.length}</p>
          <p className="text-xs text-[#555] mt-1">au total</p>
        </div>
        <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-5">
          <p className="text-xs text-[#9ca3af] mb-1">Articles traités</p>
          <p className="text-2xl font-bold text-[#e5e5e5]">
            {digests.reduce((sum: number, d: Digest) => sum + d.articles_count, 0)}
          </p>
          <p className="text-xs text-[#555] mt-1">articles pertinents</p>
        </div>
      </div>

      {/* Digests récents */}
      <div>
        <h2 className="text-base font-semibold text-[#e5e5e5] mb-4">Digests récents</h2>

        {digests.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-[#242424] rounded-xl">
            <div className="w-12 h-12 bg-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-4">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" aria-hidden="true">
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
            </div>
            <p className="text-[#9ca3af] text-sm mb-1">Aucun digest encore</p>
            <p className="text-[#555] text-xs mb-4">
              Configurez vos sources et lancez votre premier digest
            </p>
            {sources.length === 0 && (
              <Link
                href="/sources/new"
                className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
              >
                Ajouter une source →
              </Link>
            )}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {digests.map((digest: Digest) => (
              <DigestCard key={digest.id} digest={digest} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
