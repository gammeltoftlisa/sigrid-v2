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

type Curve = [number, number, number, number]
const curves: Record<string, Curve> = { easeOut: [0, 0, 0.58, 1], easeInOut: [0.42, 0, 0.58, 1] }
const turned = (ease: string | number[]): Curve => {
  const [a, b, c, d] = typeof ease === 'string' ? curves[ease] : ease
  return [1 - c, 1 - d, 1 - a, 1 - b]
}

/**
 * The very same hop played backwards: out of its square, up over the top and down to where it lies large. `from` is the
 * square and `to` the large place; `height` and `middle` are the large one's, just as when it hops in.
 */
export function hopOut(from: At, to: At, size: { height: number; middle: number }) {
  const { keyframes, transition } = hop(to, from, size)
  const back = <T,>(list: readonly T[]) => [...list].reverse()
  const part = ({ duration, times, ease }: { duration: number; times: number[]; ease: string | (string | number[])[] | number[] }) => {
    const each = Array.isArray(ease) && typeof ease[0] !== 'number' ? (ease as (string | number[])[]) : times.slice(1).map(() => ease as string | number[])
    return { duration, times: back(times).map((t) => 1 - t), ease: back(each).map(turned) }
  }
  return {
    keyframes: { x: back(keyframes.x), y: back(keyframes.y), scale: back(keyframes.scale), rotate: back(keyframes.rotate) },
    transition: { duration: transition.duration, x: part(transition.x), y: part(transition.y), scale: part(transition.scale), rotate: part(transition.rotate) } satisfies Transition,
  }
}
