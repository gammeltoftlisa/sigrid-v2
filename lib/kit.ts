import { useSyncExternalStore } from 'react'
import { z } from 'zod'

import { parseStored, readRaw, writeRaw } from './local-store'

/**
 * Your tools: the tools you own (supply ids such as "machine" or "pins"). Kept on You, and read when
 * you buy a pattern, so no pattern asks you to buy a tool you already have.
 */
const KEY = 'sigrid_kit'
const EVENT = 'sigrid-kit-change'
const EMPTY: string[] = []

let cachedRaw: string | null = null
let cached: string[] = EMPTY

function read(): string[] {
  const raw = readRaw(KEY)
  if (raw === cachedRaw) return cached
  cachedRaw = raw
  const result = parseStored(KEY, raw, z.array(z.string().max(80)).max(200))
  cached = result.status === 'ok' ? result.value : EMPTY
  return cached
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export const useKit = (): string[] => useSyncExternalStore(subscribe, read, () => EMPTY)

export function setInKit(id: string, owned: boolean) {
  const rest = read().filter((k) => k !== id)
  writeRaw(KEY, JSON.stringify(owned ? [...rest, id] : rest))
  window.dispatchEvent(new Event(EVENT))
}

/** Something you added yourself that no pattern lists, kept by its name */
const CUSTOM = 'custom:'
export const customKitId = (name: string) => `${CUSTOM}${name.trim().slice(0, 60)}`

/** Tools people often own that no pattern here asks for yet, so the search finds them too */
const MORE_TOOLS = [
  { id: 'overlocker', name: 'Overlocker' },
  { id: 'rotary-cutter', name: 'Rotary cutter' },
  { id: 'cutting-mat', name: 'Cutting mat' },
  { id: 'quilting-ruler', name: 'Quilting ruler' },
  { id: 'pattern-weights', name: 'Pattern weights' },
  { id: 'tracing-wheel', name: 'Tracing wheel' },
  { id: 'point-turner', name: 'Point turner' },
  { id: 'thimble', name: 'Thimble' },
  { id: 'clips', name: 'Sewing clips' },
  { id: 'pressing-ham', name: 'Pressing ham' },
  { id: 'walking-foot', name: 'Walking foot' },
]

/** Every tool the kit's search knows: what patterns ask for, then the rest */
export function kitCatalog(tools: { id: string; name: string }[]): { id: string; name: string }[] {
  const seen = new Set(tools.map((t) => t.id))
  return [...tools, ...MORE_TOOLS.filter((t) => !seen.has(t.id))]
}

/** A kit entry's name: a known tool's, or what you typed */
export const kitName = (id: string, catalog: { id: string; name: string }[]) =>
  id.startsWith(CUSTOM) ? id.slice(CUSTOM.length) : (catalog.find((t) => t.id === id)?.name ?? id)
