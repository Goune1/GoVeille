import React from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const base =
    'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0f0f0f] disabled:pointer-events-none disabled:opacity-50'

  const variants: Record<string, string> = {
    primary: 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white shadow-sm',
    secondary:
      'bg-[#242424] hover:bg-[#2d2d2d] active:bg-[#1a1a1a] text-[#e5e5e5] border border-[#333]',
    ghost: 'bg-transparent hover:bg-[#1a1a1a] active:bg-[#242424] text-[#9ca3af] hover:text-[#e5e5e5]',
    danger:
      'bg-red-600/10 hover:bg-red-600/20 active:bg-red-600/30 text-red-400 border border-red-600/30',
  }

  const sizes: Record<string, string> = {
    sm: 'text-xs px-3 py-1.5 gap-1.5 h-7',
    md: 'text-sm px-4 py-2 gap-2 h-9',
    lg: 'text-base px-6 py-3 gap-2 h-11',
  }

  return (
    <button
      {...props}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {loading && (
        <svg
          className="animate-spin h-4 w-4 shrink-0"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
          />
        </svg>
      )}
      {children}
    </button>
  )
}
