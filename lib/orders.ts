'use client'

import { useCallback, useEffect, useState } from 'react'

import type { PricedOrder } from './checkout'

/** An order as the server gives it to its buyer (lib/server/orders.ts) */
export type OrderView = {
  id: string
  /** Sigrid's order number, given once it's paid */
  number: number | null
  status: 'open' | 'paid' | 'failed'
  createdAt: string
  paidAt: string | null
  total: number
  order: PricedOrder
  address: { name: string; line1: string; postcode: string; city: string; country: string } | null
}

/** "Order #1001", or just "Order" until it's paid and has its number */
export const orderName = (o: OrderView) => (o.number ? `Order #${o.number}` : 'Order')

/** "18 December 2026" */
export const formatDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

/** When it was paid, or else when it was ordered: "18 December 2026" */
export const orderDate = (o: OrderView) => formatDay(o.paidAt ?? o.createdAt)

/** What it was, in a few words: "Toiletry Bag pattern, Washed linen and 2 more" */
export function orderWhat(o: OrderView): string {
  const names = [...o.order.patterns.map((p) => `${p.name} pattern`), ...o.order.shops.flatMap((s) => s.items.map((i) => i.title.split(',')[0]))]
  return names.length <= 2 ? names.join(' and ') : `${names.slice(0, 1).join(', ')} and ${names.length - 1} more`
}

function useFetched<T>(url: string | null, pick: (body: unknown) => T) {
  const [data, setData] = useState<T | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!url) return
    let live = true
    fetch(url, { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((body) => live && (setData(pick(body)), setFailed(false)))
      .catch(() => live && setFailed(true))
    return () => {
      live = false
    }
    // pick is a fixed reader
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, attempt])
  const retry = useCallback(() => setAttempt((n) => n + 1), [])
  return { data, failed, retry }
}

export const useOrders = () => useFetched('/api/orders', (b) => (b as { orders: OrderView[] }).orders)
export const useOrder = (id: string, again = 0) => useFetched(`/api/orders/${id}?n=${again}`, (b) => (b as { order: OrderView }).order)

/**
 * TEST CHECKOUT, dev only: Pay saves the address and marks the order paid on Sigrid's side (the pattern unlocks, the
 * order shows under Orders, the bag empties) without Stripe charging anything or the shops being emailed.
 * /dev/reset undoes every purchase. Remove both, with app/api/dev, before launch.
 */
export const TEST_CHECKOUT = process.env.NODE_ENV === 'development'
