'use client'

import { cn } from 'cn'
import { AnimatePresence, motion } from 'motion/react'

import { ease } from '@/components/patterns/reveal'
import { useDark } from '@/hooks/use-dark'
import { partSrc, type Square } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'

/** How long two squares take to become one, in seconds */
export const JOIN = 0.6
/** They start slowly, so you see which ones, and settle softly on each other */
const MEET = [0.5, 0, 0.2, 1] as const
/** …and how long a part takes to fade into what it has become, in its square */
const CHANGE = 0.6

/**
 * The parts of what you're making, as small squares over the film. A white square holds a part you've made and put
 * aside, as it looks right now. One with an ink line and a faint picture is the part on the table, the one you're working
 * on; a dashed one is what the step makes. A part keeps its place in the row. Parts that are put together slide into one square. Pressing one shows the step it was last worked on
 * in; nothing is marked done or undone.
 */
export function PartsShelf({
  steps,
  parts,
  row,
  landed,
  joining,
  onPick,
}: {
  steps: SewingStep2D[]
  parts: NonNullable<GarmentGuide['parts']>
  /** From left to right: in the order they were first made */
  row: Square[]
  /** Parts that have just landed: they give the same small bounce as a photo in the bag */
  landed?: string[]
  /** Squares leaving the row to become one with another: how far each has to go to it */
  joining?: Record<string, number>
  onPick: (step: number) => void
}) {
  const dark = useDark()
  return (
    <ul aria-label="Your parts" aria-hidden={row.length === 0 || undefined} className="parts-shelf">
      <AnimatePresence initial={false} mode="popLayout" custom={joining}>
        {row.map(({ id, step, state, goal }) => {
          const name = parts.find((part) => part.id === id)?.name
          return (
            <motion.li
              key={id}
              data-square={id}
              layout="position"
              variants={{
                away: { scale: 0 },
                meet: { scale: 0.9, opacity: 0 },
                here: { scale: 1, opacity: 1 },
                gone: (to?: Record<string, number>) =>
                  to?.[id] === undefined ? { scale: 0, transition: { duration: 0.25, ease } } : { x: to[id], opacity: 0, zIndex: 0, transition: { duration: JOIN, ease: MEET, opacity: { duration: 0.01, delay: JOIN + 0.25 }, zIndex: { duration: 0 } } },
              }}
              initial={joining ? 'meet' : 'away'}
              animate="here"
              exit="gone"
              // The square that others become comes forward over them as they meet
              transition={{ layout: { duration: joining ? JOIN : 0.4, ease: joining ? MEET : ease }, opacity: { duration: 0.2, delay: joining ? JOIN * 0.85 : 0 }, scale: { type: 'spring', duration: 0.45, bounce: 0.3, delay: joining ? JOIN * 0.85 : 0 } }}
            >
              <button
                type="button"
                data-control
                data-part={id}
                data-state={state}
                data-goal={goal || undefined}
                disabled={goal}
                className="part-tile"
                aria-label={goal ? `${name}: you make it in this step` : `${name}${state === 'out' ? ', in use now' : ''}: see step ${step + 1}, where you last worked on it`}
                onClick={() => onPick(step)}
              >
                {/* Worked on, a part looks different: what it was fades into what it has become */}
                <AnimatePresence initial={false}>
                  {dark !== undefined && (
                    <motion.span key={steps[step].id} className="part-face" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: CHANGE, ease: 'easeInOut' }}>
                      {/* eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and the same file flies */}
                      <img src={partSrc(steps[step], id, { dark, near: true })} alt="" className={cn('film-on-page', state === 'kept' && landed?.includes(id) && 'fly-pop')} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
              <span aria-hidden>{name}</span>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}
