'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { SuggestedSource } from '@/lib/ai/discover-sources'

const EXAMPLES = [
  'Veille sur l\'IA générative et les LLMs',
  'Actualités cybersécurité et CVE critiques',
  'Innovations climat et énergies renouvelables',
  'Tendances design produit et UX',
]

export function SourceDiscovery() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [suggestions, setSuggestions] = useState<SuggestedSource[] | null>(null)
  const [filteredCount, setFilteredCount] = useState(0)
  const [selected, setSelected] = useState<Set<number>>(new Set())
  const [adding, setAdding] = useState(false)
  const [addedCount, setAddedCount] = useState<number | null>(null)

  async function handleDiscover(e: React.FormEvent) {
    e.preventDefault()
    if (query.trim().length < 5) return

    setLoading(true)
    setError(null)
    setSuggestions(null)
    setAddedCount(null)

    try {
      const res = await fetch('/api/sources/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() }),
      })
      const data = (await res.json()) as {
        suggestions?: SuggestedSource[]
        filtered?: number
        error?: string
      }

      if (!res.ok) {
        setError(typeof data.error === 'string' ? data.error : 'Erreur lors de la recherche')
        return
      }

      const found = data.suggestions ?? []
      setSuggestions(found)
      setFilteredCount(data.filtered ?? 0)
      setSelected(new Set(found.map((_, i) => i)))
    } catch {
      setError('Erreur réseau, veuillez réessayer')
    } finally {
      setLoading(false)
    }
  }

  function toggleSelected(i: number) {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(i)) next.delete(i)
      else next.add(i)
      return next
    })
  }

  async function handleAddSelected() {
    if (!suggestions || selected.size === 0) return

    setAdding(true)
    setError(null)

    const toAdd = suggestions
      .filter((_, i) => selected.has(i))
      .map((s) => ({
        name: s.name,
        url: s.url,
        type: s.type,
        keywords: s.suggested_keywords,
      }))

    try {
      const res = await fetch('/api/sources/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sources: toAdd }),
      })
      const data = (await res.json()) as { created?: number; error?: string }

      if (!res.ok) {
        setError(typeof data.error === 'string' ? data.error : 'Erreur lors de l\'ajout')
        return
      }

      setAddedCount(data.created ?? 0)
      setTimeout(() => {
        router.push('/sources')
        router.refresh()
      }, 1200)
    } catch {
      setError('Erreur réseau, veuillez réessayer')
    } finally {
      setAdding(false)
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      {/* Formulaire de requête */}
      <Card>
        <form onSubmit={handleDiscover} className="flex flex-col gap-4">
          <div>
            <label className="text-sm font-medium text-[#e5e5e5] block mb-1.5">
              Décrivez votre besoin de veille
            </label>
            <p className="text-xs text-[#9ca3af] mb-3">
              L&apos;IA va analyser votre demande et proposer les meilleures sources (RSS et sites)
              du domaine.
            </p>
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Ex : Je veux suivre les avancées en intelligence artificielle générative, particulièrement sur les LLMs open source et les agents autonomes."
              rows={4}
              className="w-full px-3 py-2 rounded-lg bg-[#0f0f0f] border border-[#333] text-[#e5e5e5] text-sm placeholder:text-[#555] focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors duration-200 resize-none"
              maxLength={500}
            />
            <p className="text-xs text-[#555] mt-1.5 text-right">{query.length}/500</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => setQuery(ex)}
                className="text-xs px-3 py-1.5 rounded-lg bg-[#1a1a1a] border border-[#242424] text-[#9ca3af] hover:text-[#e5e5e5] hover:border-[#333] transition-all duration-200"
              >
                {ex}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-1">
            <Button type="submit" loading={loading} disabled={query.trim().length < 5}>
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              </svg>
              Trouver des sources avec l&apos;IA
            </Button>
            {loading && (
              <span className="text-xs text-[#9ca3af]">L&apos;IA recherche les meilleures sources…</span>
            )}
          </div>
        </form>
      </Card>

      {error && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          {error}
        </p>
      )}

      {/* Résultats */}
      {suggestions !== null && (
        <div className="animate-slide-up">
          {suggestions.length === 0 ? (
            <Card className="text-center py-8">
              <p className="text-sm text-[#9ca3af]">
                Aucune suggestion trouvée. Reformulez votre demande avec plus de précision.
              </p>
            </Card>
          ) : (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-[#e5e5e5]">
                    {suggestions.length} source{suggestions.length > 1 ? 's' : ''} suggérée
                    {suggestions.length > 1 ? 's' : ''}
                  </h2>
                  <p className="text-xs text-[#9ca3af] mt-0.5">
                    {selected.size} sélectionnée{selected.size > 1 ? 's' : ''}
                    {filteredCount > 0 && (
                      <span className="text-yellow-500/80">
                        {' · '}
                        {filteredCount} suggestion{filteredCount > 1 ? 's' : ''} retirée
                        {filteredCount > 1 ? 's' : ''} (URL invalide)
                      </span>
                    )}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setSelected(
                        selected.size === suggestions.length
                          ? new Set()
                          : new Set(suggestions.map((_, i) => i))
                      )
                    }
                    className="text-xs text-[#9ca3af] hover:text-[#e5e5e5] transition-colors"
                  >
                    {selected.size === suggestions.length ? 'Tout désélectionner' : 'Tout sélectionner'}
                  </button>
                  <Button
                    onClick={handleAddSelected}
                    loading={adding}
                    disabled={selected.size === 0 || addedCount !== null}
                  >
                    Ajouter ({selected.size})
                  </Button>
                </div>
              </div>

              {addedCount !== null && (
                <p className="text-sm text-green-400 bg-green-500/10 border border-green-500/20 rounded-lg px-4 py-3 mb-4">
                  ✓ {addedCount} source{addedCount > 1 ? 's' : ''} ajoutée{addedCount > 1 ? 's' : ''}{' '}
                  avec succès. Redirection…
                </p>
              )}

              <div className="flex flex-col gap-3">
                {suggestions.map((source, i) => {
                  const isSelected = selected.has(i)
                  return (
                    <label
                      key={i}
                      className={[
                        'flex gap-4 p-5 rounded-xl border cursor-pointer',
                        'transition-all duration-200',
                        isSelected
                          ? 'bg-blue-600/5 border-blue-600/30'
                          : 'bg-[#1a1a1a] border-[#242424] hover:border-[#333]',
                      ].join(' ')}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelected(i)}
                        className="mt-1 h-4 w-4 rounded border-[#333] bg-[#0f0f0f] text-blue-600 focus:ring-blue-500 focus:ring-offset-[#0f0f0f] cursor-pointer accent-blue-600"
                      />

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-medium text-[#e5e5e5]">{source.name}</span>
                          <Badge variant={source.type}>{source.type.toUpperCase()}</Badge>
                        </div>

                        <p className="text-xs text-[#9ca3af] font-mono truncate mb-2">
                          {source.url}
                        </p>

                        <p className="text-sm text-[#9ca3af] mb-3">{source.reason}</p>

                        <div className="flex flex-wrap gap-1.5">
                          {source.suggested_keywords.map((kw) => (
                            <span
                              key={kw}
                              className="px-2 py-0.5 bg-[#242424] rounded-md text-xs text-[#9ca3af] border border-[#333]"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>

                      <a
                        href={source.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="text-[#555] hover:text-blue-400 transition-colors shrink-0"
                        aria-label="Ouvrir la source"
                      >
                        <svg
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                          <polyline points="15 3 21 3 21 9" />
                          <line x1="10" y1="14" x2="21" y2="3" />
                        </svg>
                      </a>
                    </label>
                  )
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
