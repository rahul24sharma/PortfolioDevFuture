/**
 * Vercel serverless function: POST /api/contact → emails the message to you via Resend.
 *
 * Required environment variables (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY     — from resend.com → API Keys
 *   CONTACT_TO_EMAIL   — where messages should land (never exposed to the browser)
 * Optional:
 *   CONTACT_FROM_EMAIL — a sender on a domain you verified in Resend,
 *                        e.g. "Portfolio <hello@yourdomain.com>".
 *                        Defaults to Resend's test sender, which can only deliver
 *                        to the email address of your Resend account.
 */

const MAX = { name: 120, email: 200, message: 5000 }
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeHtml(s) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const body = typeof req.body === 'string' ? safeJson(req.body) : req.body || {}
  const name = String(body.name ?? '').trim()
  const email = String(body.email ?? '').trim()
  const message = String(body.message ?? '').trim()
  const honeypot = String(body.company ?? '').trim()

  // Bots fill the hidden "company" field; pretend success so they move on.
  if (honeypot) return res.status(200).json({ ok: true })

  if (!name || !email || !message) return res.status(400).json({ error: 'Please fill in every field.' })
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'That email address doesn’t look right.' })
  if (name.length > MAX.name || email.length > MAX.email || message.length > MAX.message) {
    return res.status(400).json({ error: 'That message is too long.' })
  }

  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO_EMAIL
  if (!apiKey || !to) {
    console.error('contact: RESEND_API_KEY or CONTACT_TO_EMAIL is not set')
    return res.status(503).json({ error: 'The contact form isn’t configured yet.' })
  }

  const from = process.env.CONTACT_FROM_EMAIL || 'Portfolio <onboarding@resend.dev>'
  const html = `<p><strong>${escapeHtml(name)}</strong> (${escapeHtml(email)}) wrote:</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`

  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [to],
        reply_to: email,
        subject: `Portfolio message from ${name}`,
        text: `${name} (${email}) wrote:\n\n${message}`,
        html,
      }),
    })
    if (!r.ok) {
      console.error('contact: Resend error', r.status, await r.text())
      return res.status(502).json({ error: 'Couldn’t send right now.' })
    }
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('contact: request failed', err)
    return res.status(502).json({ error: 'Couldn’t send right now.' })
  }
}

function safeJson(s) {
  try {
    return JSON.parse(s)
  } catch {
    return {}
  }
}
