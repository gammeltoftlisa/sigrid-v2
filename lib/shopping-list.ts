import { z } from 'zod'

import { readJson, removeRaw, writeRaw } from './local-store'
import type { StandardSize } from './types'
import { checkoutHref } from './checkout'

/**
 * Getting what a pattern takes, before buying it: the things you ticked ("fabric" or a supply id), in order, and
 * the product you chose for each. The wizard (/garment/[id]/get) walks through them one at a time, then shows the
 * whole order before paying.
 */
export interface ShoppingList {
  garmentId: string
  size: StandardSize
  items: string[]
  /** The product chosen for a thing: its listing id, which is in the bag */
  picks?: Record<string, string>
  /** Things passed over in the wizard: settled too, nothing bought for them */
  skipped?: string[]
}

const key = (garmentId: string) => `sigrid_list_${garmentId}`
const schema = z.strictObject({
  garmentId: z.string(),
  size: z.enum(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']),
  items: z.array(z.string().max(80)).max(50),
  picks: z.record(z.string().max(80), z.string().max(300)).optional(),
  skipped: z.array(z.string().max(80)).max(50).optional(),
})

export function loadShoppingList(garmentId: string): ShoppingList | null {
  const r = readJson(key(garmentId), schema)
  return r.status === 'ok' ? r.value : null
}

export const saveShoppingList = (list: ShoppingList) => writeRaw(key(list.garmentId), JSON.stringify(list))
export const clearShoppingList = (garmentId: string) => removeRaw(key(garmentId))

/** Past the last thing: the checkout */
export const REVIEW = 'review'

/** One step of the wizard: a thing on the list, or the review */
export const getStepHref = (garmentId: string, step: string) =>
  step === REVIEW ? checkoutHref(garmentId) : `/garment/${garmentId}/get?step=${encodeURIComponent(step)}`

/** The step after this one: the next thing on the list, or the review */
export const stepAfter = (list: ShoppingList, step: string) => list.items[list.items.indexOf(step) + 1] ?? REVIEW

/** The step before: the previous thing, or null on the first */
export const stepBefore = (list: ShoppingList, step: string) => {
  const at = step === REVIEW ? list.items.length : list.items.indexOf(step)
  return at > 0 ? list.items[at - 1] : null
}

/** A thing is settled once a product is chosen for it or it's skipped */
export const isSettled = (list: ShoppingList, item: string) => !!list.picks?.[item] || !!list.skipped?.includes(item)

/** What's still neither chosen nor skipped: checkout waits for none */
export const unsettled = (list: ShoppingList | null) => (list ? list.items.filter((s) => !isSettled(list, s)) : [])
