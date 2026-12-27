'use client'

import { useSyncExternalStore } from 'react'

import { readRaw, writeRaw } from '@/lib/local-store'

const KEY = 'sigrid_film_speed'
/** How fast the guide's films can play. 1 is as they're made */
export const SPEEDS = [0.5, 0.75, 1, 1.25, 1.5, 2]

/** What they play at until you choose */
const FIRST = 1.5

const listeners = new Set<() => void>()
// Kept here too, so it still works for now in a browser that won't save
let chosen: number | undefined
const read = () => {
  chosen ??= Number(readRaw(KEY))
  return SPEEDS.includes(chosen) ? chosen : FIRST
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** The speed you like your films at: the same in every step and every guide, kept on this device */
export function useFilmSpeed(): [number, (speed: number) => void] {
  const speed = useSyncExternalStore(subscribe, read, () => FIRST)
  return [
    speed,
    (to) => {
      chosen = to
      writeRaw(KEY, String(to))
      listeners.forEach((listener) => listener())
    },
  ]
}
