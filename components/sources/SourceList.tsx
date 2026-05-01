'use client'

import { useState } from 'react'
import { SourceCard } from './SourceCard'
import type { Source } from '@/types'

interface SourceListProps {
  initialSources: Source[]
}

export function SourceList({ initialSources }: SourceListProps) {
  const [sources, setSources] = useState<Source[]>(initialSources)

  async function handleDelete(id: string) {
    const res = await fetch(`/api/sources/${id}`, { method: 'DELETE' })
    if (res.ok) {
      setSources((prev) => prev.filter((s) => s.id !== id))
    }
  }

  async function handleToggle(id: string, active: boolean) {
    const res = await fetch(`/api/sources/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active }),
    })

    if (res.ok) {
      setSources((prev) =>
        prev.map((s) => (s.id === id ? { ...s, active } : s))
      )
    }
  }

  if (sources.length === 0) {
    return (
      <div className="text-center py-16 border border-dashed border-[#242424] rounded-xl">
        <div className="w-12 h-12 bg-[#1a1a1a] rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#555" strokeWidth="2" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="16" />
            <line x1="8" y1="12" x2="16" y2="12" />
          </svg>
        </div>
        <p className="text-[#9ca3af] text-sm mb-1">Aucune source configurée</p>
        <p className="text-[#555] text-xs">Ajoutez votre première source de veille</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {sources.map((source) => (
        <SourceCard
          key={source.id}
          source={source}
          onDelete={handleDelete}
          onToggle={handleToggle}
        />
      ))}
    </div>
  )
}
