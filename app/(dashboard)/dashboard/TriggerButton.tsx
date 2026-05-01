'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { useRouter } from 'next/navigation'

interface TriggerResult {
  message?: string
  articlesCount?: number
  sentVia?: string[]
  error?: string
}

export function TriggerButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TriggerResult | null>(null)

  async function handleTrigger() {
    setLoading(true)
    setResult(null)

    try {
      const res = await fetch('/api/digest/trigger', { method: 'POST' })
      const data = (await res.json()) as TriggerResult
      setResult(data)
      if (res.ok) router.refresh()
    } catch {
      setResult({ error: 'Erreur réseau' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-end gap-2">
      <Button onClick={handleTrigger} loading={loading} variant="secondary">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <polygon points="5 3 19 12 5 21 5 3" />
        </svg>
        Lancer un digest maintenant
      </Button>
      {result && (
        <p className={`text-xs ${result.error ? 'text-red-400' : 'text-green-400'}`}>
          {result.error ?? result.message}
        </p>
      )}
    </div>
  )
}
