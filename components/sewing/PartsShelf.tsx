'use client'

import { cn } from 'cn'
import { motion } from 'motion/react'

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
  onPick,
}: {
  steps: SewingStep2D[]
  parts: NonNullable<GarmentGuide['parts']>
  /** From left to right: the latest one you worked on is furthest to the right */
  shelf: PartState[]
  /** Parts still in the air on their way here: their place is kept, and the square comes as they land */
  away?: string[]
  onPick: (step: number) => void
}) {
  const dark = useDark()
  const kept = shelf.map((s) => ({ ...s, name: parts.find((part) => part.id === s.id)?.name }))
  return (
    <ul aria-label="Your parts, put aside" aria-hidden={kept.length === 0 || undefined} className="parts-shelf">
      {kept.map(({ id, name, step }) => (
        // When one is taken out, the others close the gap
        <motion.li key={id} layout="position" transition={{ duration: 0.4, ease }} className={cn(away?.includes(id) && 'invisible')}>
          <button type="button" data-control data-part={id} className="part-tile" aria-label={`${name}: see step ${step + 1}, where you last worked on it`} onClick={() => onPick(step)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and the same file flies */}
            {dark !== undefined && <img src={partSrc(steps[step], id, { dark, near: true })} alt="" className="film-on-page" />}
          </button>
          <span aria-hidden>{name}</span>
        </motion.li>
      ))}
    </ul>
  )
}
