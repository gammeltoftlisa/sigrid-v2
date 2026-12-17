'use client'

import { motion } from 'motion/react'
import { cn } from 'cn'

export interface ProgressSegment {
  key: string
  /** How long the piece is, in steps */
  size: number
  /** How many of them are done */
  done: number
  /** The piece you're in: drawn a touch bolder */
  current?: boolean
  /** Shown on hover, e.g. "Cutting: 2 of 5" */
  title?: string
}

/**
 * The one progress line in Sigrid: a 4px ink line on a faint track, rounded ends, cut into pieces. Each piece is as
 * long as its steps and filled as far as they're done; the one you're in is a touch bolder. The sewing guide cuts it
 * into stages, the wizard into the things to get. One piece is a plain progress line.
 */
export function ProgressSegments({
  segments,
  label,
  valueText,
  animateId,
  className,
}: {
  segments: ProgressSegment[]
  /** Give one where the line is drawn again on every page (the wizard): each fill then grows from where it was */
  animateId?: string
  /** What it's the progress of, for screen readers */
  label: string
  /** "6 of 24 steps done" */
  valueText: string
  className?: string
}) {
  const total = segments.reduce((n, s) => n + s.size, 0)
  const done = segments.reduce((n, s) => n + Math.min(s.done, s.size), 0)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={valueText}
      className={cn('flex w-full gap-1', className)}
    >
      {segments.map((s) => (
        <span key={s.key} title={s.title} className={cn('stage-segment', s.current && 'stage-segment-current')} style={{ flexGrow: s.size }}>
          {animateId ? (
            <motion.span layoutId={`${animateId}-${s.key}`} layout="size" className="stage-segment-fill" style={{ width: `${(Math.min(s.done, s.size) / s.size) * 100}%` }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />
          ) : (
            <span className="stage-segment-fill" style={{ width: `${(Math.min(s.done, s.size) / s.size) * 100}%` }} />
          )}
        </span>
      ))}
    </div>
  )
}
