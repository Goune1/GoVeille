'use client'

import { useState } from 'react'
import { Toggle } from '@/components/ui/Toggle'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import type { Profile } from '@/types'

interface PreferencesFormProps {
  profile: Profile
}

interface TelegramToken {
  token: string
  expiresAt: string
}

const HOURS = Array.from({ length: 24 }, (_, i) => i)

export function PreferencesForm({ profile }: PreferencesFormProps) {
  const [notifyEmail, setNotifyEmail] = useState(profile.notify_email)
  const [notifyTelegram, setNotifyTelegram] = useState(profile.notify_telegram)
  const [digestFrequency, setDigestFrequency] = useState(profile.digest_frequency)
  const [digestHour, setDigestHour] = useState(profile.digest_hour)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)

  const [telegramToken, setTelegramToken] = useState<TelegramToken | null>(null)
  const [generatingToken, setGeneratingToken] = useState(false)

  const botUsername = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME ?? 'VeilleAIBot'

  async function handleSave() {
    setSaving(true)
    setSavedMsg(null)

    const res = await fetch('/api/profiles', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        notify_email: notifyEmail,
        notify_telegram: notifyTelegram,
        digest_frequency: digestFrequency,
        digest_hour: digestHour,
      }),
    })

    setSaving(false)
    setSavedMsg(res.ok ? 'Préférences sauvegardées ✓' : 'Erreur lors de la sauvegarde')
  }

  async function handleGenerateToken() {
    setGeneratingToken(true)
    setTelegramToken(null)

    const res = await fetch('/api/telegram/connect', { method: 'POST' })
    if (res.ok) {
      const data = (await res.json()) as TelegramToken
      setTelegramToken(data)
    }
    setGeneratingToken(false)
  }

  function formatHour(h: number): string {
    return `${String(h).padStart(2, '0')}h00 UTC`
  }

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Notifications */}
      <Card>
        <h2 className="text-base font-semibold text-[#e5e5e5] mb-5">Canaux de notification</h2>

        <div className="flex flex-col gap-5">
          <Toggle
            checked={notifyEmail}
            onChange={setNotifyEmail}
            label="Notification par email"
            description={`Digest envoyé à : ${profile.email}`}
          />

          <div className="flex flex-col gap-4">
            <Toggle
              checked={notifyTelegram}
              onChange={setNotifyTelegram}
              label="Notification Telegram"
              description={
                profile.telegram_chat_id
                  ? 'Compte Telegram connecté ✓'
                  : 'Connectez votre compte Telegram pour activer'
              }
            />

            {/* Connexion Telegram */}
            <div className="ml-14 bg-[#0f0f0f] border border-[#242424] rounded-xl p-5">
              <h3 className="text-sm font-medium text-[#e5e5e5] mb-3">
                {profile.telegram_chat_id
                  ? 'Compte Telegram connecté'
                  : 'Connecter Telegram'}
              </h3>

              {profile.telegram_chat_id ? (
                <p className="text-xs text-green-400">
                  ✓ Votre compte Telegram est bien connecté (chat ID : {profile.telegram_chat_id})
                </p>
              ) : (
                <div className="flex flex-col gap-3">
                  <ol className="text-xs text-[#9ca3af] flex flex-col gap-1.5">
                    <li>
                      <span className="text-[#555] mr-1">1.</span>
                      Ouvrez Telegram et cherchez{' '}
                      <span className="text-blue-400 font-mono">@{botUsername}</span>
                    </li>
                    <li>
                      <span className="text-[#555] mr-1">2.</span>
                      Générez un code de connexion ci-dessous
                    </li>
                    <li>
                      <span className="text-[#555] mr-1">3.</span>
                      Envoyez ce code au bot dans Telegram
                    </li>
                  </ol>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    loading={generatingToken}
                    onClick={handleGenerateToken}
                    className="w-fit"
                  >
                    Générer un code de connexion
                  </Button>

                  {telegramToken && (
                    <div className="bg-[#1a1a1a] border border-[#333] rounded-lg p-4 animate-slide-up">
                      <p className="text-xs text-[#9ca3af] mb-2">Votre code (valable 5 min) :</p>
                      <p className="text-2xl font-bold font-mono text-blue-400 tracking-[0.3em]">
                        {telegramToken.token}
                      </p>
                      <p className="text-xs text-[#555] mt-2">
                        Envoyez ce code au bot <span className="text-blue-400">@{botUsername}</span> sur Telegram
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Planification */}
      <Card>
        <h2 className="text-base font-semibold text-[#e5e5e5] mb-5">Planification du digest</h2>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-sm font-medium text-[#e5e5e5] mb-3">Fréquence</p>
            <div className="flex gap-3">
              {[
                { value: 'daily', label: 'Quotidien' },
                { value: 'weekly', label: 'Hebdomadaire' },
              ].map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setDigestFrequency(value as 'daily' | 'weekly')}
                  className={[
                    'flex-1 py-2.5 px-4 rounded-lg text-sm font-medium border transition-all duration-200',
                    digestFrequency === value
                      ? 'bg-blue-600/10 border-blue-600/30 text-blue-400'
                      : 'bg-[#0f0f0f] border-[#333] text-[#9ca3af] hover:border-[#444] hover:text-[#e5e5e5]',
                  ].join(' ')}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="text-sm font-medium text-[#e5e5e5] block mb-3">
              Heure d&apos;envoi (UTC)
            </label>
            <select
              value={digestHour}
              onChange={(e) => setDigestHour(Number(e.target.value))}
              className="w-full px-3 py-2 rounded-lg bg-[#0f0f0f] border border-[#333] text-[#e5e5e5] text-sm focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors duration-200"
            >
              {HOURS.map((h) => (
                <option key={h} value={h}>
                  {formatHour(h)}
                </option>
              ))}
            </select>
            <p className="text-xs text-[#555] mt-1.5">
              L&apos;heure est exprimée en UTC — ajustez selon votre fuseau horaire
            </p>
          </div>
        </div>
      </Card>

      {/* Sauvegarde */}
      <div className="flex items-center gap-4">
        <Button onClick={handleSave} loading={saving}>
          Sauvegarder les préférences
        </Button>
        {savedMsg && (
          <p
            className={`text-sm ${
              savedMsg.includes('Erreur') ? 'text-red-400' : 'text-green-400'
            }`}
          >
            {savedMsg}
          </p>
        )}
      </div>
    </div>
  )
}
