import React from 'react'

interface CardProps {
  children: React.ReactNode
  className?: string
  padding?: 'sm' | 'md' | 'lg' | 'none'
}

export function Card({ children, className = '', padding = 'md' }: CardProps) {
  const paddings: Record<string, string> = {
    none: '',
    sm: 'p-4',
    md: 'p-6',
    lg: 'p-8',
  }

  return (
    <div
      className={`bg-[#1a1a1a] border border-[#242424] rounded-xl ${paddings[padding]} ${className}`}
    >
      {children}
    </div>
  )
}
