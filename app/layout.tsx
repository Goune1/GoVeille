import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'VeilleAI — Surveillance web automatique',
  description:
    'Configurez vos sources et mots-clés, recevez un digest quotidien intelligent par email ou Telegram.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>{children}</body>
    </html>
  )
}
