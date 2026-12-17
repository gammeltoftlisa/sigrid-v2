'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'

import { ease } from '@/components/patterns/reveal'

/**
 * Choosing a product in the wizard: its photo flies from where it is (a card, or the product's own page) into the
 * thing's row in the panel, shrinking into the small rounded square that takes the icon's place.
 *
 * The page usually moves on to the next thing at the same moment, so the photo can't be one element that travels:
 * where it starts is measured when + is pressed, a copy flies above everything, and the row's own photo shows once
 * it lands. Not with reduced motion.
 */
type Fly = { step: string; src: string; from: DOMRect; fromRadius: string }

let pending: Fly | null = null
/** The thing whose row is waiting for its photo: the row keeps it hidden until the copy lands */
let landing: string | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
const setLanding = (step: string | null) => {
  landing = step
  notify()
}

/** The step whose photo is still in the air, so its row waits */
export function useLanding() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    () => landing,
    () => null,
  )
}

/** Press +: remember the photo and where it is */
export function launchFly(step: string, src: string | undefined, photo: Element | null | undefined) {
  if (!src || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  pending = { step, src, from: photo.getBoundingClientRect(), fromRadius: getComputedStyle(photo).borderRadius }
  setLanding(step)
}

/** Where a photo is, inside a card or on a product's page */
export const photoOf = (root: ParentNode, id: string) => root.querySelector(`[data-fly-source="${CSS.escape(id)}"]`)

/** In the panel: waits for the row's photo to appear, then flies the copy there */
export function WizardFly() {
  const [fly, setFly] = useState<(Fly & { to: DOMRect; toRadius: string }) | null>(null)

  useEffect(() => {
    let frame = 0
    const look = () => {
      cancelAnimationFrame(frame)
      if (!pending) return
      const started = performance.now()
      const tick = () => {
        const p = pending
        if (!p) return
        const target = document.querySelector<HTMLElement>(`[data-fly-target="${CSS.escape(p.step)}"]`)
        if (target) {
          pending = null
          const to = target.getBoundingClientRect()
          // A row scrolled out of sight has nowhere to land
          if (to.bottom < 0 || to.top > window.innerHeight || to.width === 0) return setLanding(null)
          setFly({ ...p, to, toRadius: getComputedStyle(target).borderRadius })
        } else if (performance.now() - started < 1500) frame = requestAnimationFrame(tick)
        else {
          pending = null
          setLanding(null)
        }
      }
      frame = requestAnimationFrame(tick)
    }
    listeners.add(look)
    look()
    return () => {
      listeners.delete(look)
      cancelAnimationFrame(frame)
    }
  }, [])

  if (!fly) return null
  const land = () => {
    setLanding(null)
    setFly(null)
  }
  return createPortal(
    <motion.img
      src={fly.src}
      alt=""
      aria-hidden
      className="pointer-events-none fixed top-0 left-0 z-50 object-cover"
      initial={{ x: fly.from.left, y: fly.from.top, width: fly.from.width, height: fly.from.height, borderRadius: fly.fromRadius }}
      animate={{ x: fly.to.left, y: fly.to.top, width: fly.to.width, height: fly.to.height, borderRadius: fly.toRadius }}
      transition={{ duration: 0.65, ease }}
      onAnimationComplete={land}
    />,
    document.body,
  )
}
