'use client'

import { useCallback, useEffect, useState } from 'react'

import type { PricedOrder } from './checkout'

/** An order as the server gives it to its buyer (lib/server/orders.ts) */
export type OrderView = {
  id: string
  status: 'open' | 'paid' | 'failed'
  createdAt: string
  paidAt: string | null
  total: number
  order: PricedOrder
  address: { name: string; line1: string; postcode: string; city: string; country: string } | null
}

/** "18 December 2026" */
export const orderDate = (o: OrderView) =>
  new Date(o.paidAt ?? o.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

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
export function useOrder(id: string, again = 0) {
  const fetched = useFetched(id === TEST_ORDER ? null : `/api/orders/${id}?n=${again}`, (b) => (b as { order: OrderView }).order)
  // TEMP test checkout: the pretend order lives in this tab only
  const [test, setTest] = useState<{ order: OrderView | null } | null>(null)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (id === TEST_ORDER) setTest({ order: JSON.parse(sessionStorage.getItem(TEST_ORDER_KEY) ?? 'null') })
  }, [id])
  return id === TEST_ORDER ? { data: test?.order ?? null, failed: !!test && !test.order, retry: () => {} } : fetched
}

// TEMP test checkout (dev only): Pay goes through without Stripe and without saving or emailing an order. Remove with TEST_CHECKOUT.
export const TEST_CHECKOUT = process.env.NODE_ENV === 'development'
export const TEST_ORDER = 'test'
export const TEST_ORDER_KEY = 'sigrid_test_order'
