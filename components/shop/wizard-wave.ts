import { animate, stagger } from 'motion/react'

/**
 * Moving between the wizard's things: the products leave as a quick wave towards where you came from, and the next
 * thing's arrive as a softer wave from where you're going (from the right going on, the left going back). Leaving is
 * faster than arriving. Transform only, never opacity: the cards carry glass buttons. Not with reduced motion.
 */
const still = () => typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** The cards on screen; those far below aren't moved, so the wave stays light */
function cards() {
  const all = [...document.querySelectorAll<HTMLElement>('.get-main .tiles > *')]
  return all.filter((el) => el.getBoundingClientRect().top < window.innerHeight + 40)
}

/** Out: resolves once the cards have gone, then the page may change */
export async function waveOut(dir: number) {
  const els = cards()
  if (still() || els.length === 0 || dir === 0) return
  await animate(els, { x: -dir * 18, scale: 0.93 }, { duration: 0.22, ease: [0.4, 0, 1, 1], delay: stagger(0.018) })
}

/** In: placed at once where they come from (before the first paint), then sprung into place one after another */
export function waveIn(dir: number, from: 'side' | 'below' = 'side') {
  const els = cards()
  if (still() || els.length === 0 || (from === 'side' && dir === 0)) return
  const start = from === 'side' ? { x: dir * 96, y: 0, scale: 0.96 } : { x: 0, y: 14, scale: 0.98 }
  for (const el of els) el.style.transform = `translate(${start.x}px, ${start.y}px) scale(${start.scale})`
  animate(
    els,
    { x: [start.x, 0], y: [start.y, 0], scale: [start.scale, 1] },
    { type: 'spring', visualDuration: 0.55, bounce: 0.2, delay: stagger(from === 'side' ? 0.045 : 0.025) },
  )
}
