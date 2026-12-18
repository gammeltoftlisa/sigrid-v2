import { auth } from '@clerk/nextjs/server'

import { rateLimit } from '@/lib/rate-limit'
import { errorMessage, logEvent } from '@/lib/server/log'
import { listOrders } from '@/lib/server/orders'

const NO_STORE = { 'Cache-Control': 'no-store' }

/** Your paid orders, and nobody else's: the user comes from the session */
export async function GET() {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401, headers: NO_STORE })
  const limited = rateLimit(`orders:${userId}`, 60, 60_000)
  if (!limited.ok) return Response.json({ error: 'Too many tries' }, { status: 429, headers: { ...NO_STORE, 'Retry-After': String(limited.retryAfter) } })
  try {
    return Response.json({ orders: await listOrders(userId) }, { headers: NO_STORE })
  } catch (error) {
    logEvent('error', 'orders.list', { error: errorMessage(error) })
    return Response.json({ error: 'Could not read your orders' }, { status: 502, headers: NO_STORE })
  }
}
