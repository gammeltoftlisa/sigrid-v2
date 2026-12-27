import type { Transition } from 'motion/react'

type At = { x: number; y: number; scale: number }

/**
 * The hop something makes when it's put somewhere small: a photo into the bag or the wizard's row, a sewn part into its
 * square in the guide. Lifted a little, then thrown: slow up to the top of the hop, faster down into place, shrinking
 * on the way. What lands gets `fly-pop`, the small bounce.
 *
 * Moved by its centre (transform-origin 50% 50%). `height` is how tall it is on screen where it starts and `middle`
 * where its centre is then, from the top of the screen: the hop never leaves the screen.
 */
export function hop(from: At, to: At, { height, middle }: { height: number; middle: number }) {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const end = to.scale / from.scale
  // Small by the top of the hop, so it never hides what's under it for long
  const mid = Math.min(1, Math.max(end * 2.4, 0.32))
  // Up above the higher of the two ends, then down
  const rise = Math.min(0, dy) - Math.min(110, 36 + Math.hypot(dx, dy) * 0.16)
  const apex = Math.max(rise, 16 - middle + (height * mid) / 2)
  return {
    keyframes: {
      x: [from.x, from.x, to.x],
      y: [from.y, from.y - 6, from.y + apex, to.y],
      scale: [from.scale, from.scale * 1.06, from.scale * mid, to.scale],
      rotate: [0, -4, -8, 0],
    },
    transition: {
      duration: 0.75,
      x: { duration: 0.75, times: [0, 0.12, 1], ease: [0.45, 0, 0.3, 1] },
      y: { duration: 0.75, times: [0, 0.12, 0.5, 1], ease: ['easeOut', [0.35, 0.1, 0.4, 1], [0.6, 0, 0.9, 0.5]] },
      scale: { duration: 0.75, times: [0, 0.12, 0.48, 1], ease: ['easeOut', [0.15, 0.6, 0.3, 1], [0.5, 0, 0.8, 0.6]] },
      rotate: { duration: 0.75, times: [0, 0.12, 0.5, 1], ease: 'easeInOut' },
    } satisfies Transition,
  }
}
