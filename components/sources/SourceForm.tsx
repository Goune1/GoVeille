'use client'

import { useState, useRef, KeyboardEvent } from 'react'
import { useRouter } from 'next/navigation'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import type { ScrapedArticle } from '@/types'

function detectType(url: string): 'rss' | 'web' {
  const lower = url.toLowerCase()
  if (
    lower.includes('/feed') ||
    lower.includes('/rss') ||
    lower.includes('.xml') ||
    lower.includes('atom') ||
    lower.endsWith('/feed/')
  ) {
    return 'rss'
  }
  return 'web'
}

export function SourceForm() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [url, setUrl] = useState('')
  const [type, setType] = useState<'rss' | 'web'>('web')
  const [keywords, setKeywords] = useState<string[]>([])
  const [keywordInput, setKeywordInput] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [preview, setPreview] = useState<ScrapedArticle[] | null>(null)
  const [previewError, setPreviewError] = useState<string | null>(null)
  const keywordRef = useRef<HTMLInputElement>(null)

  function handleUrlChange(val: string) {
    setUrl(val)
    if (val) setType(detectType(val))
  }

  function addKeyword(raw: string) {
    const kw = raw.trim().toLowerCase()
    if (kw && !keywords.includes(kw) && keywords.length < 20) {
      setKeywords((prev) => [...prev, kw])
    }
    setKeywordInput('')
  }

  function handleKeywordKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addKeyword(keywordInput)
    } else if (e.key === 'Backspace' && !keywordInput && keywords.length > 0) {
      setKeywords((prev) => prev.slice(0, -1))
    }
  }

  function removeKeyword(kw: string) {
    setKeywords((prev) => prev.filter((k) => k !== kw))
  }

  async function handlePreview() {
    if (!url) return
    setPreviewing(true)
    setPreviewError(null)
    setPreview(null)

    try {
      const res = await fetch('/api/sources/preview', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, type }),
      })
      const data = await res.json() as { articles?: ScrapedArticle[]; error?: string }

      if (!res.ok) {
        setPreviewError(data.error ?? 'Erreur lors du test')
      } else {
        setPreview(data.articles ?? [])
      }
    } catch {
      setPreviewError('Impossible de contacter la source')
    } finally {
      setPreviewing(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const newErrors: Record<string, string> = {}

    if (!name.trim()) newErrors.name = 'Le nom est requis'
    if (!url.trim()) newErrors.url = "L'URL est requise"
    if (keywords.length === 0) newErrors.keywords = 'Au moins un mot-clé requis'

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors)
      return
    }

    setErrors({})
    setLoading(true)

    try {
      const res = await fetch('/api/sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), url: url.trim(), type, keywords }),
      })

      if (!res.ok) {
        const data = await res.json() as { error?: string }
        setErrors({ submit: data.error ?? 'Erreur lors de la création' })
        return
      }

      router.push('/sources')
      router.refresh()
    } catch {
      setErrors({ submit: 'Erreur réseau, veuillez réessayer' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 max-w-2xl">
      <Input
        label="Nom de la source"
        placeholder="Ex : TechCrunch, Blog AWS, Hacker News…"
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={errors.name}
      />

      <div className="flex flex-col gap-1.5">
        <Input
          label="URL"
          type="url"
          placeholder="https://example.com/feed.xml"
          value={url}
          onChange={(e) => handleUrlChange(e.target.value)}
          error={errors.url}
          hint="Le type sera détecté automatiquement (RSS ou Web)"
        />
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#9ca3af]">Type détecté :</span>
            <Badge variant={type}>{type.toUpperCase()}</Badge>
            <div className="flex gap-2 ml-2">
              {(['rss', 'web'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`text-xs px-2 py-0.5 rounded transition-colors duration-150 ${
                    type === t
                      ? 'text-blue-400 bg-blue-500/10'
                      : 'text-[#555] hover:text-[#9ca3af]'
                  }`}
                >
                  Forcer {t.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          {url && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              loading={previewing}
              onClick={handlePreview}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              Tester la source
            </Button>
          )}
        </div>
      </div>

      {preview !== null && (
        <Card padding="sm" className="border-[#333] animate-slide-up">
          <p className="text-xs font-medium text-[#9ca3af] mb-3">
            {preview.length === 0
              ? 'Aucun article trouvé. Vérifiez l\'URL.'
              : `${preview.length} article(s) trouvé(s) :`}
          </p>
          {preview.map((article, i) => (
            <div key={i} className="py-2 border-b border-[#242424] last:border-0">
              <p className="text-sm text-[#e5e5e5] line-clamp-1">{article.title}</p>
              <p className="text-xs text-[#555] font-mono truncate mt-0.5">{article.url}</p>
            </div>
          ))}
        </Card>
      )}

      {previewError && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          {previewError}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="text-sm font-medium text-[#e5e5e5]">Mots-clés</label>
        <div
          className={`flex flex-wrap gap-1.5 min-h-[42px] px-3 py-2 rounded-lg bg-[#1a1a1a] border cursor-text transition-colors duration-200 ${
            errors.keywords ? 'border-red-500' : 'border-[#333] focus-within:border-blue-500'
          }`}
          onClick={() => keywordRef.current?.focus()}
        >
          {keywords.map((kw) => (
            <span
              key={kw}
              className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-600/10 border border-blue-600/20 text-blue-400 rounded-md text-xs"
            >
              {kw}
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); removeKeyword(kw) }}
                className="hover:text-blue-200 transition-colors"
                aria-label={`Retirer ${kw}`}
              >
                ×
              </button>
            </span>
          ))}
          <input
            ref={keywordRef}
            value={keywordInput}
            onChange={(e) => setKeywordInput(e.target.value)}
            onKeyDown={handleKeywordKeyDown}
            onBlur={() => { if (keywordInput) addKeyword(keywordInput) }}
            placeholder={keywords.length === 0 ? 'Tapez un mot-clé puis Entrée…' : ''}
            className="flex-1 min-w-[120px] bg-transparent text-sm text-[#e5e5e5] placeholder:text-[#555] outline-none"
          />
        </div>
        {errors.keywords ? (
          <p className="text-xs text-red-400">{errors.keywords}</p>
        ) : (
          <p className="text-xs text-[#9ca3af]">
            Appuyez sur Entrée ou virgule pour ajouter un mot-clé ({keywords.length}/20)
          </p>
        )}
      </div>

      {errors.submit && (
        <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
          {errors.submit}
        </p>
      )}

      <div className="flex items-center gap-3 pt-2">
        <Button type="submit" loading={loading}>
          Créer la source
        </Button>
        <Button
          type="button"
          variant="ghost"
          onClick={() => router.push('/sources')}
        >
          Annuler
        </Button>
      </div>
    </form>
  )
}
