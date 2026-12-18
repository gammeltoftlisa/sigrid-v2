import { writeRaw } from './local-store'
import { sewingSaved } from './sewing-store'
import type { Garment, StandardSize } from './types'

export const allSizes: StandardSize[] = ['XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL']

// EU numeric equivalent shown next to each letter size, e.g. "XS / 34"
export const euSizes: Record<StandardSize, number> = {
  XXS: 32,
  XS: 34,
  S: 36,
  M: 38,
  L: 40,
  XL: 42,
  XXL: 44,
}

/**
 * A size as it's written everywhere: always the letter (S, M, L), as on the pattern's page. Clothes add the EU size
 * ("M / 38"); things that aren't worn (a bag) have no EU size, so just the letter.
 */
export const sizeLabel = (size: StandardSize, garment?: Pick<Garment, 'category'> | null) => (garment && !isWorn(garment) ? size : `${size} / ${euSizes[size]}`)

/** Clothes are sized to a body, so your profile's size applies; accessories (a bag) aren't */
export const isWorn = (garment: Pick<Garment, 'category'>) => garment.category !== 'Accessories'

const STORAGE_KEY = 'sigrid_user_size'

export function loadSavedSize(): StandardSize | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw && raw in euSizes ? (raw as StandardSize) : null
  } catch {
    return null
  }
}

export function saveSize(size: StandardSize) {
  if (!writeRaw(STORAGE_KEY, size).ok) return
  writeRaw(`${STORAGE_KEY}_at`, new Date().toISOString())
  sewingSaved()
}
