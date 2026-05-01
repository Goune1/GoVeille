import { NextRequest, NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/server'

interface TelegramUpdate {
  message?: {
    chat: { id: number }
    text?: string
    from?: { first_name?: string }
  }
}

async function sendReply(chatId: string, text: string): Promise<void> {
  await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text,
        parse_mode: 'Markdown',
      }),
    }
  )
}

export async function POST(request: NextRequest) {
  const body = (await request.json()) as TelegramUpdate
  const message = body.message

  if (!message?.text) {
    return NextResponse.json({ ok: true })
  }

  const chatId = String(message.chat.id)
  const text = message.text.trim().toUpperCase()

  const supabase = createServiceRoleClient()

  // Vérifier si c'est un code de connexion (8 caractères hex)
  if (/^[0-9A-F]{8}$/.test(text)) {
    const { data: token } = await supabase
      .from('connection_tokens')
      .select('user_id, expires_at')
      .eq('token', text)
      .single()

    if (!token) {
      await sendReply(
        chatId,
        '❌ Code invalide ou expiré. Générez un nouveau code depuis vos paramètres VeilleAI.'
      )
      return NextResponse.json({ ok: true })
    }

    if (new Date(token.expires_at) < new Date()) {
      await sendReply(
        chatId,
        '⏰ Ce code a expiré. Veuillez générer un nouveau code depuis vos paramètres.'
      )
      await supabase.from('connection_tokens').delete().eq('token', text)
      return NextResponse.json({ ok: true })
    }

    // Lier le chat_id au profil
    await supabase
      .from('profiles')
      .update({ telegram_chat_id: chatId, notify_telegram: true })
      .eq('id', token.user_id)

    // Supprimer le token utilisé
    await supabase.from('connection_tokens').delete().eq('token', text)

    await sendReply(
      chatId,
      '✅ *Votre compte Telegram est maintenant connecté à VeilleAI !*\n\nVous recevrez vos digests directement ici. Bonne veille !'
    )
  } else if (message.text.trim() === '/start') {
    const name = message.from?.first_name ?? 'vous'
    await sendReply(
      chatId,
      `👋 Bonjour ${name} ! Je suis le bot *VeilleAI*.\n\nPour connecter votre compte, rendez-vous dans vos paramètres VeilleAI et envoyez-moi votre code de connexion.`
    )
  } else {
    await sendReply(
      chatId,
      '💡 Pour connecter votre compte VeilleAI, envoyez votre code de connexion (8 caractères) disponible dans vos paramètres.'
    )
  }

  return NextResponse.json({ ok: true })
}
