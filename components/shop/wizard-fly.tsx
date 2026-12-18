'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import { cn } from 'cn'

/**
 * Choosing a product in the wizard: its photo flies from where it is (a card, or the product's own page) into the
 * thing's row in the panel, shrinking into the small rounded square that takes the icon's place.
 *
 * Where it starts is measured when + is pressed, a copy flies above everything into the row on this page, and the
 * row's own photo shows once it lands. Only then does the page move on (launchFly resolves on landing), so the
 * whole flight is seen first. Not with reduced motion.
 */
type Fly = { step: string; src: string; from: DOMRect; fromRadius: string }

let pending: Fly | null = null
/** The WizardFly that does the flying, when more than one is on the page */
let flyer: symbol | null = null
/** The thing whose row is waiting for its photo: the row keeps it hidden until the copy lands */
let landing: string | null = null
/** Waiting for the photo to land (or for the flight to be called off) */
let landed: (() => void) | null = null
/** The thing whose photo just landed: the row's photo gives a small bounce */
let popped: string | null = null
const listeners = new Set<() => void>()
const notify = () => listeners.forEach((l) => l())
const setLanding = (step: string | null) => {
  landing = step
  if (!step) {
    // The page moves on as it lands: the bounce plays in the panel while the products move along
    const go = landed
    landed = null
    go?.()
  }
  notify()
}
const pop = (step: string) => {
  popped = step
  notify()
  setTimeout(() => {
    if (popped === step) {
      popped = null
      notify()
    }
  }, 450)
}

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** How a row's photo should show: hidden while it's in the air, bouncing as it lands */
export function useLanding(): { landing: string | null; popped: string | null } {
  const l = useSyncExternalStore(subscribe, () => landing, () => null)
  const p = useSyncExternalStore(subscribe, () => popped, () => null)
  return { landing: l, popped: p }
}

/** Press +: remember the photo and where it is. Resolves once it has landed in its row (at once without a flight) */
export function launchFly(step: string, photo: Element | null | undefined): Promise<void> {
  // The picture already on screen (Next's own copy of it, loaded), never the shop's address again
  const img = photo instanceof HTMLImageElement ? photo : photo?.querySelector('img')
  const shown = img?.complete && img.naturalWidth > 0 ? img.currentSrc || img.src : undefined
  if (!shown || !photo || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return Promise.resolve()
  landed?.()
  pending = { step, src: shown, from: photo.getBoundingClientRect(), fromRadius: radiusOf(photo) }
  // The card's own photo gives a little as it's picked up
  img?.animate([{ transform: 'scale(1)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
  const done = new Promise<void>((resolve) => (landed = resolve))
  setLanding(step)
  return done
}

/** The corner radius the photo is seen with: its own, or that of the frame that clips it */
function radiusOf(el: Element) {
  for (let e: Element | null = el, n = 0; e && n < 4; e = e.parentElement, n++) {
    const r = getComputedStyle(e).borderTopLeftRadius
    if (parseFloat(r) > 0) return r
  }
  return '0px'
}

/**
 * Where a flying photo lands, the same everywhere: a small square with rounded corners (28px, the thumbnail radius).
 * In the wizard it's the thing's row, which then shows its photo; on the bag it sits over the icon, which gives the same
 * small bounce as the photo lands.
 */
export function FlyTarget({ id, className, children }: { id: string; className?: string; children?: React.ReactNode }) {
  return (
    <span data-fly-target={id} className={cn('relative flex size-7 shrink-0 rounded-(--thumb-radius)', className)}>
      {children}
    </span>
  )
}

/** Anything added to the bag outside the wizard: its photo flies to the bag in the navigation, as a chosen thing flies to its row */
export const flyToBag = (photo: Element | null | undefined) => void launchFly('bag', photo)

/** Where a photo is, inside a card or on a product's page */
export const photoOf = (root: ParentNode, id: string) => root.querySelector(`[data-fly-source="${CSS.escape(id)}"]`)

/** In the panel: waits for the row's photo to appear, then flies the copy there */
export function WizardFly() {
  const [fly, setFly] = useState<(Fly & { to: DOMRect; toRadius: string }) | null>(null)
  // The app has one in its frame and the wizard its own (for when it stands alone): only one of them flies
  const [owner] = useState(() => Symbol('fly'))

  useEffect(() => {
    if (flyer && flyer !== owner) return
    flyer = owner
    let frame = 0
    const look = () => {
      cancelAnimationFrame(frame)
      if (!pending) return
      const started = performance.now()
      const tick = () => {
        const p = pending
        if (!p) return
        // The one on screen: the rail's bag and the tab bar's are both there, one of them hidden
        const target = [...document.querySelectorAll<HTMLElement>(`[data-fly-target="${CSS.escape(p.step)}"]`)].find((t) => t.getBoundingClientRect().width > 0)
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
      if (flyer === owner) flyer = null
      listeners.delete(look)
      cancelAnimationFrame(frame)
    }
  }, [owner])

  if (!fly) return null
  const land = () => {
    pop(fly.step)
    setLanding(null)
    setFly(null)
  }
  // Flown by its centre: the copy keeps the starting size and is moved and scaled, so it stays sharp.
  // It closes in to a square on the way (a tall photo loses its top and bottom), so it lands exactly in the square
  const { from, to } = fly
  const dx = to.left + to.width / 2 - (from.left + from.width / 2)
  const dy = to.top + to.height / 2 - (from.top + from.height / 2)
  const side = Math.min(from.width, from.height)
  const end = to.width / side
  const cropY = (from.height - side) / 2
  const cropX = (from.width - side) / 2
  // The hop: up above the higher of the two ends, then down into the row
  // Small by the top of the hop, so it never hides what's under it for long
  const mid = Math.max(end * 2.4, 0.32)
  const rise = Math.min(0, dy) - Math.min(110, 36 + Math.hypot(dx, dy) * 0.16)
  // …and never above the top of the screen
  const apex = Math.max(rise, 16 - (from.top + from.height / 2) + (from.height * mid) / 2)
  const px = (v: string) => parseFloat(v) || 0
  const r0 = px(fly.fromRadius)
  const r1 = px(fly.toRadius) / end
  const clip = (y: number, x: number, r: number) => `inset(${y}px ${x}px ${y}px ${x}px round ${r}px)`
  return createPortal(
    <motion.img
      src={fly.src}
      alt=""
      aria-hidden
      className="pointer-events-none fixed z-50 object-cover"
      style={{ left: from.left, top: from.top, width: from.width, height: from.height, transformOrigin: '50% 50%' }}
      initial={{ x: 0, y: 0, scale: 1, rotate: 0, clipPath: clip(0, 0, r0) }}
      animate={{
        // Lifted a little as you press, then thrown: slow up to the top of the hop, faster down into place
        x: [0, 0, dx],
        y: [0, -6, apex, dy],
        scale: [1, 1.06, mid, end],
        rotate: [0, -4, -8, 0],
        clipPath: [clip(0, 0, r0), clip(0, 0, r0), clip(cropY, cropX, r1)],
      }}
      transition={{
        duration: 0.75,
        x: { duration: 0.75, times: [0, 0.12, 1], ease: [0.45, 0, 0.3, 1] },
        y: { duration: 0.75, times: [0, 0.12, 0.5, 1], ease: ['easeOut', [0.35, 0.1, 0.4, 1], [0.6, 0, 0.9, 0.5]] },
        scale: { duration: 0.75, times: [0, 0.12, 0.48, 1], ease: ['easeOut', [0.15, 0.6, 0.3, 1], [0.5, 0, 0.8, 0.6]] },
        rotate: { duration: 0.75, times: [0, 0.12, 0.5, 1], ease: 'easeInOut' },
        clipPath: { duration: 0.75, times: [0, 0.12, 1], ease: [0.22, 1, 0.36, 1] },
      }}
      onAnimationComplete={land}
    />,
    document.body,
  )
}
