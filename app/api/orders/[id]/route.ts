import { auth } from '@clerk/nextjs/server'

import { paymentsEnabled } from '@/lib/payments'
import { rateLimit } from '@/lib/rate-limit'
import { errorMessage, logEvent } from '@/lib/server/log'
import { getOrder } from '@/lib/server/orders'
import { applyCheckoutSession } from '@/lib/server/stripe-events'
import { getStripe } from '@/lib/stripe'

const NO_STORE = { 'Cache-Control': 'no-store' }

/**
 * One of your orders. Right after paying, the order may not be marked paid yet: then Stripe is asked about the
 * order's own checkout (never one named in the link), and what it says is recorded, as the webhook would.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401, headers: NO_STORE })
  const { id } = await params
  if (!/^ord_[a-f0-9]{24}$/.test(id)) return Response.json({ error: 'No such order' }, { status: 404, headers: NO_STORE })
  const limited = rateLimit(`order:${userId}`, 60, 60_000)
  if (!limited.ok) return Response.json({ error: 'Too many tries' }, { status: 429, headers: { ...NO_STORE, 'Retry-After': String(limited.retryAfter) } })
  try {
    let order = await getOrder(userId, id)
    if (!order) return Response.json({ error: 'No such order' }, { status: 404, headers: NO_STORE })
    if (order.status === 'open' && order.sessionId && paymentsEnabled) {
      const session = await getStripe().checkout.sessions.retrieve(order.sessionId)
      if (session.metadata?.userId === userId && session.status === 'complete') {
        await applyCheckoutSession(session, session.created)
        order = (await getOrder(userId, id)) ?? order
      }
    }
    const { sessionId, ...shown } = order
    void sessionId
    return Response.json({ order: shown }, { headers: NO_STORE })
  } catch (error) {
    logEvent('error', 'orders.read', { error: errorMessage(error) })
    return Response.json({ error: 'Could not read the order' }, { status: 502, headers: NO_STORE })
  }
}
