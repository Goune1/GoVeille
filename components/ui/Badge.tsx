import React from 'react'

type BadgeVariant = 'default' | 'rss' | 'web' | 'success' | 'warning' | 'error' | 'email' | 'telegram'

interface BadgeProps {
  children: React.ReactNode
  variant?: BadgeVariant
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants: Record<BadgeVariant, string> = {
    default: 'bg-[#242424] text-[#9ca3af] border-[#333]',
    rss: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
    web: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
    success: 'bg-green-500/10 text-green-400 border-green-500/30',
    warning: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30',
    error: 'bg-red-500/10 text-red-400 border-red-500/30',
    email: 'bg-purple-500/10 text-purple-400 border-purple-500/30',
    telegram: 'bg-sky-500/10 text-sky-400 border-sky-500/30',
  }

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium border ${variants[variant]}`}
    >
      {children}
    </span>
  )
}
