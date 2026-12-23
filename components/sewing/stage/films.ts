import type { StandardSize } from '@/lib/types'

import type { Scene } from './scene'
import { toiletryBagScenes } from './toiletry-bag'

const cache = new Map<string, Record<number, Scene>>()

/** The films of a guide's steps, by step id, in a size: only the guides that have them yet. The same object for the same size, so a film never restarts on its own */
export function filmsFor(garmentId: string, size: StandardSize | null, photo?: string | null): Record<number, Scene> | null {
  if (garmentId !== 'toiletry-bag') return null
  const key = `${garmentId}:${size ?? ''}:${photo ?? ''}`
  let films = cache.get(key)
  if (!films) {
    films = toiletryBagScenes(size, photo ?? undefined)
    cache.set(key, films)
  }
  return films
}
