'use client'

import { cn } from 'cn'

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
  shelf: PartState[]
  /** Parts still in the air on their way here: their square waits, empty */
  away?: string[]
  onPick: (step: number) => void
}) {
  const dark = useDark()
  // In the order you last worked on them, the latest at the end. From the same step: as the guide lists them
  const kept = parts.flatMap((part) => shelf.filter((s) => s.id === part.id).map((s) => ({ ...s, name: part.name }))).sort((a, b) => a.step - b.step)
  return (
    <ul aria-label="Your parts, put aside" aria-hidden={kept.length === 0 || undefined} className="parts-shelf">
      {kept.map(({ id, name, step }) => (
        <li key={id}>
          <button type="button" data-control data-part={id} className="part-tile" aria-label={`${name}: see step ${step + 1}, where you last worked on it`} onClick={() => onPick(step)}>
            {/* eslint-disable-next-line @next/next/no-img-element -- small, already the right size, and the same file flies */}
            {dark !== undefined && <img src={partSrc(steps[step], id, { dark, near: true })} alt="" className={cn('film-on-page', away?.includes(id) && 'invisible')} />}
          </button>
          <span aria-hidden>{name}</span>
        </li>
      ))}
    </ul>
  )
}
