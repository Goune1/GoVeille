'use client'

import { useState } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'

export default function RegisterPage() {
  const supabase = createClient()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    if (password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.')
      setLoading(false)
      return
    }

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    })

    if (error) {
      setError(error.message)
      setLoading(false)
      return
    }

    setSuccess(true)
    setLoading(false)
  }

  if (success) {
    return (
      <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-8 text-center animate-slide-up">
        <div className="w-12 h-12 bg-green-500/10 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2" aria-hidden="true">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h2 className="text-xl font-semibold text-[#e5e5e5] mb-2">Vérifiez votre email</h2>
        <p className="text-sm text-[#9ca3af]">
          Un lien de confirmation a été envoyé à <strong className="text-[#e5e5e5]">{email}</strong>.
          Cliquez dessus pour activer votre compte.
        </p>
      </div>
    )
  }

  return (
    <div className="bg-[#1a1a1a] border border-[#242424] rounded-xl p-8 animate-slide-up">
      <h2 className="text-xl font-semibold text-[#e5e5e5] mb-6">Créer un compte</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <Input
          label="Email"
          type="email"
          placeholder="vous@exemple.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <Input
          label="Mot de passe"
          type="password"
          placeholder="8 caractères minimum"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          hint="Au moins 8 caractères"
        />

        {error && (
          <p className="text-sm text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <Button type="submit" loading={loading} className="w-full mt-2">
          Créer mon compte
        </Button>
      </form>

      <p className="text-sm text-center text-[#9ca3af] mt-6">
        Déjà un compte ?{' '}
        <Link href="/login" className="text-blue-400 hover:text-blue-300 transition-colors">
          Se connecter
        </Link>
      </p>
    </div>
  )
}
