'use client'

import { cn } from 'cn'
import { AnimatePresence, motion } from 'motion/react'

import { ease } from '@/components/patterns/reveal'
import { useDark } from '@/hooks/use-dark'
import { partSrc, type PartState } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'

/**
 * What you've made and put aside for now, as small squares over the film: each part as it looks right now, with its
 * name. What you're working on is the big picture under it, so it isn't here. Pressing one shows the step it was last
 * worked on in; nothing is marked done or undone. With nothing put aside there's
 * nothing to see; the row only keeps its height, so the film stays where it is.
 */
export function PartsShelf({
  steps,
  parts,
  shelf,
  away,
  landed,
  onPick,
}: {
  steps: SewingStep2D[]
  parts: NonNullable<GarmentGuide['parts']>
  /** From left to right: the latest one you worked on is furthest to the right */
  shelf: PartState[]
  /** Parts that aren't in their square just now: on their way here, or just taken out. The white square is there, empty */
  away?: string[]
  /** Parts that have just landed: they give the same small bounce as a photo in the bag */
  landed?: string[]
  onPick: (step: number) => void
}) {
  const dark = useDark()
  const kept = shelf.map((s) => ({ ...s, name: parts.find((part) => part.id === s.id)?.name }))
  return (
    <ul aria-label="Your parts, put aside" aria-hidden={kept.length === 0 || undefined} className="parts-shelf">
      {/* A square comes forward, white and empty, before its part hops in. When one is taken out it goes, and the others close the gap */}
      <AnimatePresence initial={false} mode="popLayout">
      {kept.map(({ id, name, step }) => (
        <motion.li key={id} layout="position" initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0, transition: { duration: 0.25, ease } }} transition={{ layout: { duration: 0.4, ease }, scale: { type: 'spring', duration: 0.45, bounce: 0.22 } }}>
          <button type="button" data-control data-part={id} className="part-tile" aria-label={`${name}: see step ${step + 1}, where you last worked on it`} onClick={() => onPick(step)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and the same file flies */}
            {dark !== undefined && <img src={partSrc(steps[step], id, { dark, near: true })} alt="" className={cn('film-on-page', away?.includes(id) ? 'invisible' : landed?.includes(id) && 'fly-pop')} />}
          </button>
          <span aria-hidden>{name}</span>
        </motion.li>
      ))}
      </AnimatePresence>
    </ul>
  )
}
