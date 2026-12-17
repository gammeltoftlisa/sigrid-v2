'use client'

import { ProgressSegments } from '@/components/patterns/progress-segments'
import type { JourneySection } from '@/lib/journeys'

/**
 * How far the whole make has come, as one line cut into its stages (ProgressSegments): each stage's piece is as long
 * as its steps, filled as far as they're done, and the one you're in is drawn a little bolder. It shows progress
 * only, never which step you happen to be looking at.
 */
export function StageProgress({ journeys, completedUntil, total, className }: { journeys: JourneySection[]; completedUntil: number; total: number; className?: string }) {
  const done = Math.min(completedUntil, total)
  return (
    <ProgressSegments
      label="Progress through the guide"
      valueText={`${done} of ${total} steps done`}
      className={className}
      segments={journeys.map((j) => {
        const d = j.stepIndices.filter((i) => i < completedUntil).length
        return { key: j.key, size: j.stepIndices.length, done: d, current: d < j.stepIndices.length && j.stepIndices[0] <= completedUntil, title: `${j.title}: ${d} of ${j.stepIndices.length}` }
      })}
    />
  )
}
