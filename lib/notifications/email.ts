import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY)
}

function markdownToHtml(markdown: string): string {
  return markdown
    .replace(
      /^## (.+)$/gm,
      '<h2 style="color:#1e293b;margin:24px 0 8px;font-size:18px;font-weight:600;">$1</h2>'
    )
    .replace(
      /^### (.+)$/gm,
      '<h3 style="color:#334155;margin:16px 0 4px;font-size:16px;font-weight:600;">$1</h3>'
    )
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(
      /\[(.+?)\]\((.+?)\)/g,
      '<a href="$2" style="color:#3b82f6;text-decoration:none;">$1</a>'
    )
    .replace(
      /^- (.+)$/gm,
      '<li style="margin-bottom:6px;padding-left:4px;">$1</li>'
    )
    .replace(
      /(<li[^>]*>[\s\S]*?<\/li>\n?)+/g,
      (match) =>
        `<ul style="padding-left:20px;margin:8px 0;list-style-type:disc;">${match}</ul>`
    )
    .replace(/\n\n/g, '</p><p style="margin:12px 0;line-height:1.6;">')
    .replace(/\n/g, '<br>')
}

export function isEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY && process.env.RESEND_FROM_EMAIL)
}

export async function sendDigestEmail(
  to: string,
  digest: string,
  articlesCount: number
): Promise<void> {
  if (!isEmailConfigured()) {
    throw new Error('EMAIL_NOT_CONFIGURED')
  }

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const htmlBody = markdownToHtml(digest)
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://veilleai.com'

  const html = `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>VeilleAI — Digest</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;">
          <tr>
            <td style="background-color:#0f172a;border-radius:12px 12px 0 0;padding:32px 40px;">
              <h1 style="margin:0;color:#ffffff;font-size:26px;font-weight:700;letter-spacing:-0.5px;">
                Veille<span style="color:#3b82f6;">AI</span>
              </h1>
              <p style="margin:8px 0 0;color:#94a3b8;font-size:14px;">
                ${today.charAt(0).toUpperCase() + today.slice(1)} &bull; ${articlesCount} article${articlesCount > 1 ? 's' : ''} pertinent${articlesCount > 1 ? 's' : ''}
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#ffffff;padding:40px;border-left:1px solid #e2e8f0;border-right:1px solid #e2e8f0;">
              <p style="margin:0 0 12px;line-height:1.6;color:#1e293b;">${htmlBody}</p>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;border-radius:0 0 12px 12px;border:1px solid #e2e8f0;border-top:none;padding:24px 40px;text-align:center;">
              <p style="margin:0;color:#64748b;font-size:13px;line-height:1.5;">
                Ce digest a été généré automatiquement par <strong>VeilleAI</strong>.
              </p>
              <p style="margin:8px 0 0;font-size:13px;">
                <a href="${appUrl}/parametres" style="color:#3b82f6;text-decoration:none;">Gérer mes préférences</a>
                &nbsp;&bull;&nbsp;
                <a href="${appUrl}/dashboard" style="color:#3b82f6;text-decoration:none;">Voir mes digests</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`

  await getResend().emails.send({
    from: process.env.RESEND_FROM_EMAIL!,
    to,
    subject: `VeilleAI — ${articlesCount} article${articlesCount > 1 ? 's' : ''} · ${today}`,
    html,
  })
}
