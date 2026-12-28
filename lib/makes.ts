'use client'

import { useSyncExternalStore } from 'react'

import { openPhoto } from './avatar'
import { announceStorageProblem, readJson, readRaw, removeRaw, storedKeys, tryWriteRaw } from './local-store'
import { makeSchema, type Make } from './make-types'
import { makeSaved } from './sewing-store'

/**
 * Your own record of a finished project: how it went, photos and a comment. Saved in this browser at once, and on the account
 * by the sewing sync, like progress. Sewing a pattern again keeps it, until you change it.
 */
const PREFIX = 'sigrid_make_'
const screens = new Set<() => void>()
const changed = () => screens.forEach((redraw) => redraw())

// Read from storage only when the saved text has changed, so a screen gets the same object each time
const cache = new Map<string, { raw: string; make: Make | null }>()

export function loadMake(garmentId: string): Make | null {
  const key = PREFIX + garmentId
  const raw = readRaw(key)
  if (raw === null) return null
  const known = cache.get(key)
  if (known?.raw === raw) return known.make
  const result = readJson(key, makeSchema)
  const make = result.status === 'ok' ? result.value : null
  cache.set(key, { raw, make })
  return make
}

export const listMakes = (): Make[] => storedKeys(PREFIX).flatMap((key) => loadMake(key.slice(PREFIX.length)) ?? [])

/** Puts one in this browser. False when there's no room. */
export function storeMake(make: Make): boolean {
  const result = tryWriteRaw(PREFIX + make.garmentId, JSON.stringify(make))
  if (result.ok) changed()
  return result.ok
}

export function forgetMake(garmentId: string) {
  removeRaw(PREFIX + garmentId)
  changed()
}

export function clearMakes() {
  storedKeys(PREFIX).forEach(removeRaw)
  changed()
}

/** Saves how it went, the photos or the comment, keeping the rest. False when it couldn't be saved; the person has been told. */
export function saveMake(garmentId: string, change: Partial<Pick<Make, 'rating' | 'photos' | 'comment'>>): boolean {
  const now = loadMake(garmentId)
  const ok = storeMake({ garmentId, rating: now?.rating ?? null, photos: now?.photos ?? [], comment: now?.comment ?? null, ...change, updatedAt: new Date().toISOString() })
  if (ok) makeSaved()
  else announceStorageProblem('full')
  return ok
}

function subscribe(redraw: () => void) {
  screens.add(redraw)
  window.addEventListener('storage', redraw)
  return () => {
    screens.delete(redraw)
    window.removeEventListener('storage', redraw)
  }
}

export const useMake = (garmentId: string) => useSyncExternalStore(subscribe, () => loadMake(garmentId), () => null)

/** Small enough to keep in the browser and on the account, sharp enough for the largest place it's shown */
const LONG_SIDE = 1000
/** As text. Under MAX_PHOTO, so three to a project leave room in the browser for more projects */
const TARGET = 300_000

export async function shrinkPhoto(file: File): Promise<string> {
  const photo = await openPhoto(file)
  try {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    // A very detailed photo can still be too big: a little smaller each time until it fits
    for (let side = LONG_SIDE; ctx && side > 300; side *= 0.8) {
      const scale = Math.min(1, side / Math.max(photo.width, photo.height))
      canvas.width = Math.max(1, Math.round(photo.width * scale))
      canvas.height = Math.max(1, Math.round(photo.height * scale))
      ctx.drawImage(photo, 0, 0, canvas.width, canvas.height)
      const url = canvas.toDataURL('image/jpeg', 0.8)
      if (url.length <= TARGET) return url
    }
  } finally {
    photo.close()
  }
  throw new Error('This photo couldn’t be opened. Try a JPG or PNG.')
}
