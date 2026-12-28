'use client'

import { useUser } from '@clerk/nextjs'
import { useCallback } from 'react'
import { z } from 'zod'

import { readJson, removeRaw, writeRaw } from './local-store'
import { clearShoppingList, loadShoppingList, saveShoppingList, type ShoppingList } from './shopping-list'

/**
 * The order you're in the middle of: the wizard for a pattern, and where in it you were. Kept on your account (so
 * it follows you to another device) and on this device (so it's there at once). It stays until you pay or cancel it.
 */
export interface OpenOrder {
  garmentId: string
  /** The step you were on, or "review" once you'd reached the checkout */
  step: string
  size: ShoppingList['size']
  items: string[]
  updatedAt: number
}

const KEY = 'sigrid_open_order'
const schema = z.strictObject({
  garmentId: z.string().max(100),
  step: z.string().max(80),
  size: z.enum(['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']),
  items: z.array(z.string().max(80)).max(50),
  updatedAt: z.number(),
})

export function useOpenOrder() {
  const { user } = useUser()
  const saved = schema.safeParse(user?.unsafeMetadata.openOrder)
  const local = readJson(KEY, schema)
  // The newer of the two: this device may be ahead of the account while it saves, or behind it from another device
  const order =
    [saved.success ? saved.data : null, local.status === 'ok' ? local.value : null]
      .filter((o): o is OpenOrder => !!o)
      .sort((a, b) => b.updatedAt - a.updatedAt)[0] ?? null

  const remember = useCallback(
    (list: ShoppingList, step: string) => {
      const next: OpenOrder = { garmentId: list.garmentId, step, size: list.size, items: list.items, updatedAt: Date.now() }
      const same = (o: OpenOrder | null) =>
        !!o && o.garmentId === next.garmentId && o.step === step && o.size === next.size && o.items.join() === next.items.join()
      const here = readJson(KEY, schema)
      if (!same(here.status === 'ok' ? here.value : null)) writeRaw(KEY, JSON.stringify(next))
      const was = schema.safeParse(user?.unsafeMetadata.openOrder)
      if (user && !same(was.success ? was.data : null))
        void user.update({ unsafeMetadata: { ...user.unsafeMetadata, openOrder: next } }).catch(() => {})
    },
    [user],
  )

  /** Closes the order here and on the account; false when the account couldn't be reached, so it's still open */
  const forget = useCallback(async () => {
    removeRaw(KEY)
    if (!user?.unsafeMetadata.openOrder) return true
    return user.update({ unsafeMetadata: { ...user.unsafeMetadata, openOrder: null } }).then(
      () => true,
      () => false,
    )
  }, [user])

  return { order, remember, forget }
}

/** Opens an order from another device here: its list comes back, its choices are made again in the wizard */
export function restoreList(order: OpenOrder) {
  if (!loadShoppingList(order.garmentId)) saveShoppingList({ garmentId: order.garmentId, size: order.size, items: order.items })
}

export const cancelList = (garmentId: string) => clearShoppingList(garmentId)
