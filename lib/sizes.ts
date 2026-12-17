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

/** "M / 38", or a garment's own name for the size (a bag's "Medium") */
export const sizeLabel = (size: StandardSize, garment?: Pick<Garment, 'sizeNames'> | null) => garment?.sizeNames?.[size] ?? `${size} / ${euSizes[size]}`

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
