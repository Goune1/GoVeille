function telegramApiBase(): string {
  return `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}`
}

export function isTelegramConfigured(): boolean {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN)
}

interface TelegramApiResponse {
  ok: boolean
  description?: string
}

export async function sendTelegramMessage(
  chatId: string,
  text: string,
  parseMode: 'Markdown' | 'HTML' = 'Markdown'
): Promise<void> {
  if (!isTelegramConfigured()) {
    throw new Error('TELEGRAM_NOT_CONFIGURED')
  }
  const MAX_LENGTH = 4096

  let messageText = text

  if (text.length > MAX_LENGTH) {
    const truncated = text.slice(0, MAX_LENGTH - 120)
    const lastNewline = truncated.lastIndexOf('\n')
    messageText =
      truncated.slice(0, lastNewline > 0 ? lastNewline : MAX_LENGTH - 120) +
      '\n\n_[Message tronqué — voir le digest complet dans l\'application]_'
  }

  const response = await fetch(`${telegramApiBase()}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: messageText,
      parse_mode: parseMode,
      disable_web_page_preview: false,
    }),
  })

  if (!response.ok) {
    const error = (await response.json()) as TelegramApiResponse
    throw new Error(`Telegram API error: ${error.description ?? response.statusText}`)
  }
}

export async function sendTelegramDigest(chatId: string, digest: string): Promise<void> {
  try {
    await sendTelegramMessage(chatId, digest)
  } catch (error) {
    const msg = error instanceof Error ? error.message : String(error)

    if (
      msg.includes('bot was blocked') ||
      msg.includes('chat not found') ||
      msg.includes('user is deactivated')
    ) {
      console.warn(`[telegram] Envoi ignoré pour chat ${chatId}: ${msg}`)
      return
    }

    throw error
  }
}
