import 'server-only'

import { clerkClient } from '@clerk/nextjs/server'

import type { PricedOrder } from '@/lib/checkout'

import { getDb } from './db'
import { recordEntitlement } from './entitlements'

/**
 * TEST CHECKOUT, dev only (see TEST_CHECKOUT in lib/orders.ts). Remove before launch.
 * Marks one of your open orders paid as the webhook would, without the shops' email, and unlocks its patterns.
 */
export async function testPay(userId: string, orderId: string): Promise<boolean> {
  const db = getDb()
  const rows = await db("UPDATE orders SET status = 'paid', paid_at = now(), number = CASE WHEN number IS NULL THEN nextval('order_number') ELSE number END WHERE id = $1 AND user_id = $2 AND status = 'open' RETURNING lines", [orderId, userId])
  if (!rows.length) return false
  const { lines } = rows[0] as { lines: PricedOrder }
  const at = Math.floor(Date.now() / 1000)
  for (const p of lines.patterns ?? [])
    await recordEntitlement({ userId, garmentId: p.garmentId, status: 'active', paymentIntentId: null, checkoutSessionId: `test_${orderId}`, at })
  return true
}

/** Undoes every purchase: patterns, orders, the order in progress on the account, and the sewing of what was bought */
export async function resetPurchases(userId: string): Promise<string[]> {
  const db = getDb()
  const owned = (await db('SELECT garment_id FROM entitlements WHERE user_id = $1', [userId])) as { garment_id: string }[]
  const ids = owned.map((r) => r.garment_id)
  await db('DELETE FROM entitlements WHERE user_id = $1', [userId])
  await db('DELETE FROM orders WHERE user_id = $1', [userId])
  if (ids.length) {
    await db('DELETE FROM sewing_projects WHERE user_id = $1 AND garment_id = ANY($2::text[])', [userId, ids])
    await db('DELETE FROM sewing_steps WHERE user_id = $1 AND garment_id = ANY($2::text[])', [userId, ids])
  }
  const clerk = await clerkClient()
  const user = await clerk.users.getUser(userId)
  await clerk.users.updateUserMetadata(userId, { unsafeMetadata: { ...user.unsafeMetadata, openOrder: null } })
  return ids
}
