'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Toggle } from '@/components/ui/Toggle'
import type { Source } from '@/types'

interface SourceCardProps {
  source: Source
  onDelete: (id: string) => void
  onToggle: (id: string, active: boolean) => void
}

function formatDate(dateString: string | null): string {
  if (!dateString) return 'Jamais'
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function SourceCard({ source, onDelete, onToggle }: SourceCardProps) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [toggling, setToggling] = useState(false)

  async function handleToggle(checked: boolean) {
    setToggling(true)
    onToggle(source.id, checked)
    setToggling(false)
  }

  async function handleDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setDeleting(true)
    onDelete(source.id)
  }

  return (
    <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-5 hover:border-[#333] transition-colors duration-200 animate-slide-up">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-medium text-[#e5e5e5]">{source.name}</span>
            <Badge variant={source.type as 'rss' | 'web'}>
              {source.type.toUpperCase()}
            </Badge>
            {!source.active && <Badge variant="warning">Désactivée</Badge>}
          </div>

          <p className="text-xs text-[#9ca3af] font-mono truncate mb-3">{source.url}</p>

          <div className="flex flex-wrap gap-1.5 mb-3">
            {source.keywords.map((kw) => (
              <span
                key={kw}
                className="px-2 py-0.5 bg-[#242424] rounded-md text-xs text-[#9ca3af] border border-[#333]"
              >
                {kw}
              </span>
            ))}
          </div>

          <p className="text-xs text-[#555]">
            Dernière vérification : {formatDate(source.last_fetched_at)}
          </p>
        </div>

        <div className="flex flex-col items-end gap-3 shrink-0">
          <Toggle
            checked={source.active}
            onChange={handleToggle}
            disabled={toggling}
          />

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => setConfirmDelete(false)}
                className="text-xs text-[#9ca3af] hover:text-[#e5e5e5] transition-colors"
              >
                Annuler
              </button>
              <Button
                variant="danger"
                size="sm"
                loading={deleting}
                onClick={handleDelete}
              >
                Confirmer
              </Button>
            </div>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="text-[#555] hover:text-red-400"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
              Supprimer
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
