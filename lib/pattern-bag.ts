import { useSyncExternalStore } from 'react'
import { z } from 'zod'

import { parseStored, readRaw, writeRaw } from './local-store'

/**
 * Patterns waiting in the bag, beside the shop's things: added from Explore or a pattern's page, paid for together
 * at the one checkout. Kept in the browser, like the rest of the bag.
 */
const KEY = 'sigrid_pattern_bag'
const EVENT = 'sigrid-bag-change'
const EMPTY: string[] = []

let cachedRaw: string | null = null
let cached: string[] = EMPTY

function read(): string[] {
  const raw = readRaw(KEY)
  if (raw === cachedRaw) return cached
  cachedRaw = raw
  const result = parseStored(KEY, raw, z.array(z.string().min(1).max(100)).max(20))
  cached = result.status === 'ok' ? [...new Set(result.value)] : EMPTY
  return cached
}

function write(ids: string[]) {
  writeRaw(KEY, JSON.stringify(ids))
  window.dispatchEvent(new Event(EVENT))
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export const usePatternBag = (): string[] => useSyncExternalStore(subscribe, read, () => EMPTY)
export const addPatternToBag = (garmentId: string) => write([...read().filter((id) => id !== garmentId), garmentId])
export const removePatternFromBag = (garmentId: string) => write(read().filter((id) => id !== garmentId))
export const restorePatternToBag = (garmentId: string, index: number) => {
  const rest = read().filter((id) => id !== garmentId)
  write([...rest.slice(0, index), garmentId, ...rest.slice(index)])
}
