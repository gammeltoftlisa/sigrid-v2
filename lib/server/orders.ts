import 'server-only'

import { createHash } from 'node:crypto'

import { priceOrder, unitInEur, type OrderItem, type OrderPattern, type PricedOrder } from '@/lib/checkout'
import { approxEur } from '@/lib/fabric/pricing'
import { getProduct } from '@/lib/shop/product'

import { getDb } from './db'
import { errorMessage, logEvent } from './log'

/** What the browser sends for one thing in the bag: which product, which variant, how many. Never a price. */
export type OrderRequestItem = { sourceId: string; handle: string; variantId?: number; units: number }

export type Address = { name: string; line1: string; postcode: string; city: string; country: string }

/**
 * The order priced here, from each shop's own product as it is now: the browser only says what and how many, so a
 * price can't be changed on the way. A product the shop no longer has, or has sold out, is refused by name.
 */
export async function priceOnServer(
  items: OrderRequestItem[],
  shipping: Record<string, string>,
  patterns: OrderPattern[] = [],
): Promise<{ order: PricedOrder } | { missing: string }> {
  const priced: OrderItem[] = []
  for (const want of items) {
    const product = await getProduct(want.sourceId, want.handle)
    if (!product) return { missing: want.handle }
    const { item } = product
    const variant = want.variantId ? item.variants?.find((v) => v.id === want.variantId) : undefined
    if (want.variantId && item.variants?.length && !variant) return { missing: item.title }
    if (!product.available) return { missing: item.title }
    const unitPrice = variant?.price ?? item.unitPrice
    priced.push({
      listingId: item.id,
      sourceId: item.sourceId,
      shop: item.sourceName,
      title: variant ? `${item.title}, ${variant.label}` : item.title,
      image: variant?.image ?? item.image,
      units: want.units,
      unitEur: unitInEur(unitPrice, approxEur(1, item.currency)),
      detail: item.unitMeters ? `${Math.round(want.units * item.unitMeters * 100) / 100} m` : want.units > 1 ? `${want.units} of these` : undefined,
    })
  }
  return { order: priceOrder(priced, shipping, patterns) }
}

/**
 * Keeps the order before it's paid. The same order from the same person within the hour is the same row (and the
 * same Stripe checkout), so two tabs or a reload never make two.
 */
export async function saveOrder({
  userId,
  order,
  email,
  bucket,
}: {
  userId: string
  order: PricedOrder
  email?: string
  bucket: number
}): Promise<string> {
  const id = `ord_${createHash('sha256')
    .update(`${userId}|${bucket}|${JSON.stringify(order)}`)
    .digest('hex')
    .slice(0, 24)}`
  await getDb()('INSERT INTO orders (id, user_id, total_cents, lines, email) VALUES ($1, $2, $3, $4, $5) ON CONFLICT (id) DO NOTHING', [
    id,
    userId,
    Math.round(order.total * 100),
    JSON.stringify(order),
    email ?? null,
  ])
  return id
}

export async function linkSession(orderId: string, sessionId: string) {
  await getDb()('UPDATE orders SET session_id = $2 WHERE id = $1', [orderId, sessionId])
}

/**
 * Pressing Pay sends the order: it gets Sigrid's order number then, the next one, once, whether or not the payment
 * goes through after
 */
export async function placeOrder({ userId, orderId }: { userId: string; orderId: string }) {
  const rows = await getDb()(
    "UPDATE orders SET number = nextval('order_number') WHERE id = $1 AND user_id = $2 AND number IS NULL RETURNING id",
    [orderId, userId],
  )
  return rows.length > 0
}

/** Where the parcels go, given as the buyer presses Pay; only on their own order that isn't paid yet */
export async function setAddress({ userId, orderId, address }: { userId: string; orderId: string; address: Address }) {
  const rows = await getDb()("UPDATE orders SET address = $3 WHERE id = $1 AND user_id = $2 AND status = 'open' RETURNING id", [
    orderId,
    userId,
    JSON.stringify(address),
  ])
  return rows.length > 0
}

/**
 * Stripe says the order is paid: marked once, and the order email goes out once, whichever of the webhook and the
 * page gets here first
 */
export async function orderPaid(orderId: string) {
  const db = getDb()
  // It has its number from Pay; one paid some other way gets the next one now
  const rows = await db(
    "UPDATE orders SET status = 'paid', paid_at = now(), number = CASE WHEN number IS NULL THEN nextval('order_number') ELSE number END WHERE id = $1 AND status = 'open' RETURNING number, lines, address, email",
    [orderId],
  )
  if (!rows.length) return
  const { number, lines, address, email } = rows[0] as { number: number; lines: PricedOrder; address: Address | null; email: string | null }
  if (!lines.shops.length) return
  try {
    await sendOrderEmail(orderId, Number(number), lines, address, email)
    await db('UPDATE orders SET notified_at = now() WHERE id = $1', [orderId])
  } catch (error) {
    // The order is kept either way: `notified_at` stays empty, so it can be found and sent again
    logEvent('error', 'order.email', { orderId, error: errorMessage(error) })
  }
}

export async function orderFailed(orderId: string) {
  await getDb()("UPDATE orders SET status = 'failed' WHERE id = $1 AND status = 'open'", [orderId])
}

const eur = (n: number) => `€${n.toFixed(2)}`

/** An order kept before patterns came in lists had one `pattern` */
export const patternsOf = (order: PricedOrder & { pattern?: OrderPattern }): OrderPattern[] => order.patterns ?? (order.pattern ? [order.pattern] : [])

/** The order as Sigrid reads it to order from each shop: one block per shop, what to order, delivery, where it goes */
export function orderText(orderId: string, number: number, order: PricedOrder, address: Address | null, email: string | null): string {
  const to = address ? [address.name, address.line1, `${address.postcode} ${address.city}`, address.country].join('\n') : '(no address given)'
  const shops = order.shops.map((s) =>
    [
      `${s.shop}`,
      ...s.items.map((i) => `  ${i.units} × ${i.title}${i.detail ? ` (${i.detail})` : ''}  ${eur(i.units * i.unitEur)}`),
      `  Delivery: ${s.method.label}, ${s.method.days}  ${s.shipping ? eur(s.shipping) : 'free'}`,
      `  Shop total: ${eur(s.subtotal + s.shipping)}`,
    ].join('\n'),
  )
  return [
    `Order #${number}`,
    `(${orderId})`,
    `Buyer: ${email ?? 'unknown'}`,
    ...patternsOf(order).map((p) => `Pattern (Sigrid): ${p.name}  ${eur(p.price)}`),
    '',
    'Order from each shop:',
    '',
    shops.join('\n\n'),
    '',
    'Send to:',
    to,
    '',
    `Paid in all: ${eur(order.total)}`,
  ]
    .filter((l) => l !== null)
    .join('\n')
}

/**
 * Tells Sigrid there's an order to place, grouped by shop. Sent through Resend when RESEND_API_KEY and ORDERS_EMAIL
 * are set; until then the order is written to the server log, and kept in the database either way.
 */
async function sendOrderEmail(orderId: string, number: number, order: PricedOrder, address: Address | null, email: string | null) {
  const text = orderText(orderId, number, order, address, email)
  const key = process.env.RESEND_API_KEY
  const to = process.env.ORDERS_EMAIL
  if (!key || !to) {
    logEvent('info', 'order.placed', { orderId, number, text })
    return
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': `order-${orderId}` },
    body: JSON.stringify({
      from: process.env.ORDERS_FROM ?? 'Sigrid orders <orders@resend.dev>',
      to,
      subject: `New order #${number}: ${order.shops.map((s) => s.shop).join(', ')}`,
      text,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!res.ok) throw new Error(`Resend ${res.status}`)
}

/** One order as its buyer sees it: what, when, where to, and whether it's paid */
export type OrderView = {
  id: string
  /** Sigrid's order number, given when Pay is pressed */
  number: number | null
  status: 'open' | 'paid' | 'failed'
  createdAt: string
  paidAt: string | null
  total: number
  order: PricedOrder
  address: Address | null
}

type OrderRow = { id: string; number: number | string | null; status: OrderView['status']; created_at: Date | string; paid_at: Date | string | null; total_cents: number; lines: PricedOrder; address: Address | null }
const iso = (d: Date | string | null) => (d === null ? null : new Date(d).toISOString())
const view = (r: OrderRow): OrderView => ({
  id: r.id,
  number: r.number === null ? null : Number(r.number),
  status: r.status,
  createdAt: iso(r.created_at)!,
  paidAt: iso(r.paid_at),
  total: r.total_cents / 100,
  order: { ...r.lines, patterns: patternsOf(r.lines) },
  address: r.address,
})

/** Everything you've paid for, newest first. Orders that were never paid aren't orders, so they don't show. */
export async function listOrders(userId: string): Promise<OrderView[]> {
  const rows = (await getDb()(
    "SELECT id, number, status, created_at, paid_at, total_cents, lines, address FROM orders WHERE user_id = $1 AND status = 'paid' ORDER BY paid_at DESC LIMIT 100",
    [userId],
  )) as OrderRow[]
  return rows.map(view)
}

/** One of your own orders, paid or not (the page right after paying may get here before Stripe has said so) */
export async function getOrder(userId: string, orderId: string): Promise<(OrderView & { sessionId: string | null }) | null> {
  const rows = (await getDb()(
    'SELECT id, number, status, created_at, paid_at, total_cents, lines, address, session_id FROM orders WHERE id = $1 AND user_id = $2',
    [orderId, userId],
  )) as (OrderRow & { session_id: string | null })[]
  return rows[0] ? { ...view(rows[0]), sessionId: rows[0].session_id } : null
}
