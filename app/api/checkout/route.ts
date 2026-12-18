import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'

import type { OrderPattern } from '@/lib/checkout'

import { getCatalogItem, getGuideOutline } from '@/lib/data'
import { paymentsEnabled } from '@/lib/payments'
import { limitShared } from '@/lib/server/rate-limit'
import { entitlementStatus } from '@/lib/server/entitlements'
import { errorMessage, logEvent } from '@/lib/server/log'
import { priceOnServer, placeOrder, setAddress } from '@/lib/server/orders'
import { applyCheckoutSession } from '@/lib/server/stripe-events'
import { acceptWaiver, createCheckout, findPaidCheckout } from '@/lib/stripe'

const id = z.string().min(1).max(100)
const bodySchema = z.object({
  /** One pattern, as before lists */
  garmentId: id.optional(),
  garmentIds: z.array(id).max(20).default([]),
  items: z
    .array(
      z.object({
        sourceId: id,
        handle: z.string().min(1).max(250),
        variantId: z.number().int().positive().optional(),
        units: z.number().int().min(1).max(500),
      }),
    )
    .max(40)
    .default([]),
  /** Each shop's delivery method, by shop */
  shipping: z.record(id, z.string().max(40)).default({}),
})

const addressSchema = z.object({
  name: z.string().trim().min(1).max(120),
  line1: z.string().trim().min(1).max(200),
  postcode: z.string().trim().min(1).max(20),
  city: z.string().trim().min(1).max(80),
  country: z.string().length(2),
})
const paySchema = z.object({
  sessionId: z.string().regex(/^cs_[a-zA-Z0-9_]{1,200}$/),
  orderId: z.string().regex(/^ord_[a-f0-9]{24}$/),
  /** The buyer asked to start straight away and knows they lose the right to cancel once they open it */
  acceptWithdrawalWaiver: z.literal(true).optional(),
  address: addressSchema.optional(),
}).refine((b) => b.acceptWithdrawalWaiver || b.address, 'Nothing to keep')

/**
 * Starts paying for an order: a pattern, the things from the shops, or both. Every price, and each shop's delivery,
 * is worked out here; the browser only says what, how many and which delivery.
 */
export async function POST(request: Request) {
  if (!paymentsEnabled) return Response.json({ error: 'Payments are off' }, { status: 404 })
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401 })

  const limited = await limitShared(`checkout:${userId}`, 20, 60_000)
  if (!limited.ok) return Response.json({ error: 'Too many tries' }, { status: 429, headers: { 'Retry-After': String(limited.retryAfter) } })

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'That request could not be read' }, { status: 400 })
  const { items, shipping } = parsed.data
  const garmentIds = [...new Set([...(parsed.data.garmentId ? [parsed.data.garmentId] : []), ...parsed.data.garmentIds])]
  if (!garmentIds.length && items.length === 0) return Response.json({ error: 'Nothing to pay for' }, { status: 400 })

  try {
    const patterns: OrderPattern[] = []
    for (const garmentId of garmentIds) {
      const item = getCatalogItem(garmentId)
      if (!item) return Response.json({ error: 'Unknown pattern' }, { status: 404 })
      // Never charge for a pattern that can't be sewn yet
      if (!getGuideOutline(garmentId)?.steps.length) return Response.json({ error: 'This guide isn’t ready yet' }, { status: 409 })
      // Never a second payment for the same pattern: not when it's owned, not while the first is still clearing,
      // and not when Stripe has a payment the webhook hasn't told us about yet
      const status = await entitlementStatus(userId, garmentId)
      if (status === 'active') return Response.json({ error: 'Already yours', garmentId }, { status: 409 })
      if (status === 'processing') return Response.json({ error: 'Your payment for this pattern is still being processed', garmentId }, { status: 409 })
      const paid = await findPaidCheckout(userId, garmentId)
      if (paid) {
        await applyCheckoutSession(paid, paid.created)
        return Response.json({ error: 'Already yours', garmentId }, { status: 409 })
      }
      patterns.push({ garmentId, name: item.name, price: item.price })
    }
    const priced = await priceOnServer(items, shipping, patterns)
    if ('missing' in priced) return Response.json({ error: 'Not available', missing: priced.missing }, { status: 410 })
    const checkout = await createCheckout({ userId, order: priced.order, origin: new URL(request.url).origin })
    return Response.json(checkout, { headers: { 'Cache-Control': 'no-store' } })
  } catch (error) {
    logEvent('error', 'checkout.start', { garmentIds, error: errorMessage(error) })
    return Response.json({ error: 'Could not start checkout' }, { status: 502 })
  }
}

/** Pressing Pay: keeps where the parcels go and, with a pattern, that the buyer asked to start straight away */
export async function PATCH(request: Request) {
  if (!paymentsEnabled) return Response.json({ error: 'Payments are off' }, { status: 404 })
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401 })

  const parsed = paySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'That request could not be read' }, { status: 400 })
  const { sessionId, orderId, acceptWithdrawalWaiver, address } = parsed.data

  try {
    // Pay sends the order, so this is when it gets its number
    await placeOrder({ userId, orderId })
    if (address && !(await setAddress({ userId, orderId, address }))) return Response.json({ error: 'Unknown order' }, { status: 404 })
    if (acceptWithdrawalWaiver && !(await acceptWaiver({ userId, sessionId }))) return Response.json({ error: 'Unknown payment' }, { status: 404 })
    return Response.json({ ok: true })
  } catch (error) {
    logEvent('error', 'checkout.pay', { error: errorMessage(error) })
    return Response.json({ error: 'Could not save that' }, { status: 502 })
  }
}
