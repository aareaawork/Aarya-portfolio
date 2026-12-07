const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

// Lightweight per-instance rate limiter (5 requests per 10 minutes per IP)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000
const RATE_LIMIT_MAX = 5
const ipRequests = new Map()

function isRateLimited(ip) {
  const now = Date.now()
  const recent = (ipRequests.get(ip) || []).filter(
    (timestamp) => now - timestamp < RATE_LIMIT_WINDOW_MS
  )

  if (recent.length >= RATE_LIMIT_MAX) {
    ipRequests.set(ip, recent)
    return true
  }

  recent.push(now)
  ipRequests.set(ip, recent)
  return false
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const forwarded = req.headers['x-forwarded-for']
  const clientIp =
    (typeof forwarded === 'string' ? forwarded.split(',')[0].trim() : '') ||
    req.socket?.remoteAddress ||
    'unknown'

  if (isRateLimited(clientIp)) {
    return res.status(429).json({
      error: 'Too many messages sent recently. Please try again in a few minutes.',
    })
  }

  let body = {}
  try {
    body =
      typeof req.body === 'string'
        ? JSON.parse(req.body || '{}')
        : req.body || {}
  } catch {
    return res.status(400).json({ error: 'Invalid JSON payload.' })
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return res.status(400).json({ error: 'Invalid request body.' })
  }

  // Honeypot check: silently succeed for bots without sending email
  if (body.website && String(body.website).trim() !== '') {
    return res.status(200).json({ ok: true })
  }

  const name = String(body.name || '').trim()
  const email = String(body.email || '').trim()
  const subject = String(body.subject || '').trim()
  const message = String(body.message || '').trim()

  if (name.length < 2 || name.length > 100) {
    return res.status(400).json({
      error: 'Please enter your name (2–100 characters).',
    })
  }

  if (!EMAIL_REGEX.test(email) || email.length > 254) {
    return res.status(400).json({
      error: 'Please enter a valid email address.',
    })
  }

  if (subject.length < 2 || subject.length > 150) {
    return res.status(400).json({
      error: 'Please enter a subject (2–150 characters).',
    })
  }

  if (message.length < 10 || message.length > 2000) {
    return res.status(400).json({
      error: 'Please enter a message (10–2000 characters).',
    })
  }

  if (!process.env.RESEND_API_KEY && typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile('.env.local')
    } catch {
      // Ignore when .env.local is absent (e.g. production)
    }
  }

  const resendApiKey = (process.env.RESEND_API_KEY || '').trim()
  const toEmail = (process.env.CONTACT_TO_EMAIL || '').trim()
  const fromEmail = (process.env.CONTACT_FROM_EMAIL || '').trim()

  if (!resendApiKey || !toEmail || !fromEmail) {
    return res.status(503).json({
      error:
        'Email delivery is not configured on the server yet. Please connect via LinkedIn or GitHub.',
    })
  }

  const fromAddressMatch = fromEmail.match(/<([^>]+)>/)
  const fromAddress = (fromAddressMatch ? fromAddressMatch[1] : fromEmail)
    .trim()
    .toLowerCase()

  if (
    !EMAIL_REGEX.test(toEmail) ||
    toEmail.toLowerCase() === fromEmail.toLowerCase() ||
    toEmail.toLowerCase() === fromAddress
  ) {
    console.error('Invalid contact recipient configuration')
    return res.status(503).json({
      error:
        'Email delivery is temporarily unavailable due to server configuration. Please connect via LinkedIn or GitHub.',
    })
  }

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject}`,
        text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}`,
        html: `
          <div style="font-family: system-ui, sans-serif; line-height: 1.6; color: #111827;">
            <h2 style="margin: 0 0 12px;">New Portfolio Message</h2>
            <p style="margin: 4px 0;"><strong>Name:</strong> ${escapeHtml(name)}</p>
            <p style="margin: 4px 0;"><strong>Email:</strong> ${escapeHtml(email)}</p>
            <p style="margin: 4px 0;"><strong>Subject:</strong> ${escapeHtml(subject)}</p>
            <hr style="margin: 16px 0; border: none; border-top: 1px solid #e5e7eb;" />
            <p style="white-space: pre-wrap; margin: 0;">${escapeHtml(message)}</p>
          </div>
        `,
      }),
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error(
        'Resend API error:',
        response.status,
        errorData?.message || errorData?.name || ''
      )

      if (response.status === 429) {
        const retryAfter = response.headers?.get?.('retry-after')
        if (retryAfter) {
          res.setHeader('Retry-After', retryAfter)
        }
        return res.status(429).json({
          error:
            'Too many messages are being sent right now. Please wait a few minutes and try again, or connect via LinkedIn.',
        })
      }

      if (response.status === 401 || response.status === 403) {
        return res.status(503).json({
          error:
            'Email delivery is temporarily unavailable due to server configuration. Please connect via LinkedIn or GitHub.',
        })
      }

      if (response.status === 422 || response.status === 400) {
        return res.status(400).json({
          error:
            'Unable to send with the provided email details. Please check your email address and try again.',
        })
      }

      return res.status(503).json({
        error:
          'The email service is temporarily unavailable. Please try again in a moment.',
      })
    }

    const result = await response.json().catch(() => ({}))
    if (!result?.id) {
      console.error('Resend API returned ok without email id')
      return res.status(502).json({
        error:
          'Unable to confirm email delivery right now. Please try again shortly.',
      })
    }

    return res.status(200).json({ ok: true })
  } catch (error) {
    console.error('Contact API error:', error?.message || error)
    return res.status(503).json({
      error:
        'Unable to reach the email service right now. Please try again in a moment.',
    })
  }
}
