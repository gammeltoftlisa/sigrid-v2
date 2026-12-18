'use client'

import { z } from 'zod'

import { readJson, removeRaw, writeRaw } from './local-store'

/**
 * That things were ordered for a pattern (through its wizard), so asking for them again first says so. It's
 * forgotten once that pattern's guide is finished: the things were used, and the next time starts clean.
 */
export interface NeedsOrder {
  orderId: string
  /** When it was paid, ISO */
  at: string
}

const key = (garmentId: string) => `sigrid_needs_order_${garmentId}`
const schema = z.strictObject({ orderId: z.string().max(100), at: z.string().max(40) })

export function loadNeedsOrder(garmentId: string): NeedsOrder | null {
  const r = readJson(key(garmentId), schema)
  return r.status === 'ok' ? r.value : null
}
export const saveNeedsOrder = (garmentId: string, order: NeedsOrder) => writeRaw(key(garmentId), JSON.stringify(order))
export const clearNeedsOrder = (garmentId: string) => removeRaw(key(garmentId))
