import 'server-only'

/**
 * An email to Sigrid itself, through Resend: an order to place, a review to look at. False when it isn't set up
 * (RESEND_API_KEY and ORDERS_EMAIL), so the caller can log instead. `key` stops the same email going twice.
 */
export async function mailSigrid({ key, subject, text }: { key: string; subject: string; text: string }): Promise<boolean> {
  const apiKey = process.env.RESEND_API_KEY
  const to = process.env.ORDERS_EMAIL
  if (!apiKey || !to) return false
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json', 'Idempotency-Key': key },
    body: JSON.stringify({ from: process.env.ORDERS_FROM ?? 'Sigrid orders <orders@resend.dev>', to, subject, text }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}`)
  return true
}
