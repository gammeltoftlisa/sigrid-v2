import { auth } from '@clerk/nextjs/server'

import { testPay } from '@/lib/server/dev-test'

/** TEST CHECKOUT, dev only: pays an open order without Stripe. Remove before launch. */
export async function POST(request: Request) {
  if (process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 })
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401 })
  const body = (await request.json().catch(() => null)) as { orderId?: unknown } | null
  if (typeof body?.orderId !== 'string') return Response.json({ error: 'Which order?' }, { status: 400 })
  return (await testPay(userId, body.orderId)) ? Response.json({ ok: true }) : Response.json({ error: 'No such open order' }, { status: 404 })
}
