'use client'

import { motion, AnimatePresence } from 'motion/react'
import { IconArrowBackUp, IconCheck, IconChevronLeft, IconChevronRight, IconConfetti } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { StatusBadge } from '@/components/patterns/status-badge'
import { ease } from '@/components/patterns/reveal'
import type { JourneySection } from '@/lib/journeys'
import type { SewingStep2D } from '@/lib/types'
import { progressStateOf } from '@/components/legacy/progress'
import { StageProgress } from './StageProgress'
import { StepTip, StepTool, StepTools } from './step-parts'
import { TOOLS } from './tools'

/**
 * The step you're on, and everything about it in one place, so your eyes never leave it. Read top to bottom in
 * order of what matters while sewing, each part with one look (`step-parts.tsx`): the title (what to do), the
 * instruction in reading size with its measurements, the tip (the one shaded box), then under a line only the tools
 * for this step. At the foot, quietly: where you are (the stage, the step number, a progress line cut into stages)
 * right above Mark done, the button that moves it.
 *
 * Looking at another step is never the same as finishing one: the card says it's done or still to come, and the
 * main button takes you back to the step you're on instead of marking anything.
 *
 * The card fills its column, so the buttons sit in the same place on every step however long the instruction is.
 */
export default function StepCard({
  steps,
  journeys,
  viewStep,
  completedUntil,
  garmentName,
  onNext,
  onPreview,
}: {
  steps: SewingStep2D[]
  journeys: JourneySection[]
  viewStep: number
  completedUntil: number
  garmentName: string
  /** Mark the step you're on done (or open the summary when everything is) */
  onNext: () => void
  /** Show a step without changing progress */
  onPreview: (index: number) => void
}) {
  const total = steps.length
  const allDone = completedUntil >= total
  const step = steps[Math.min(viewStep, total - 1)]
  const state = progressStateOf(viewStep, completedUntil)
  const viewingOther = !allDone && viewStep !== completedUntil
  const journey = journeys.find((j) => j.stepIndices.includes(viewStep))
  const tool = step.tool ? TOOLS[step.tool] : null
  const isLast = completedUntil === total - 1

  return (
    <section aria-label="This step" className="glass-panel step-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-(--radius) border">
      {/* What to do: the only part that scrolls, when an instruction is long */}
      <div className="container-pad min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={allDone ? 'done' : viewStep}
            aria-live="polite"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease }}
            className="flex flex-col gap-4"
          >
            {allDone ? (
              <>
                <h2 className="title-lg">{garmentName} is <em className="display-italic">finished</em>.</h2>
                <p className="text-base text-muted-foreground">All {total} steps are done. Take a moment to enjoy it.</p>
              </>
            ) : (
              <>
                <div className="flex flex-col gap-2">
                  {state === 'done' && <StatusBadge status="success" className="self-start">Done</StatusBadge>}
                  {state === 'upcoming' && <StatusBadge status="neutral" className="self-start">Still to come</StatusBadge>}
                  <h2 className={`title-lg ${state === 'done' ? 'text-muted-foreground' : ''}`}>{step.title}</h2>
                  <p className="max-w-prose text-base leading-relaxed">{step.instruction}</p>
                </div>

                {step.tip && <StepTip><p>{step.tip}</p></StepTip>}

                {tool && (
                  <StepTools>
                    <StepTool icon={<tool.Icon aria-hidden />}>{tool.label}</StepTool>
                  </StepTools>
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Where you are, then what to do about it, right under what you read */}
      <footer className="container-foot flex flex-col gap-3 divider-top">
        {/* Where you are: quiet, by the button that moves it, so the line fills as you press */}
        <div className="flex flex-col gap-2">
          <div className="flex items-baseline justify-between gap-3">
            <p className="eyebrow min-w-0 truncate text-muted-foreground">{allDone ? 'Finished' : (journey?.title ?? 'Step')}</p>
            <p className="shrink-0 text-xs font-medium text-brand-ink tabular-nums">{allDone ? `${total} of ${total}` : `Step ${viewStep + 1} of ${total}`}</p>
          </div>
          <StageProgress journeys={journeys} completedUntil={completedUntil} total={total} />
        </div>
        <div className="flex items-center gap-2">
          {!allDone && (
            <Button variant="outline" size="icon-lg" onClick={() => onPreview(viewStep - 1)} disabled={viewStep === 0} aria-label="Previous step">
              <IconChevronLeft />
            </Button>
          )}
          {viewingOther ? (
            <Button variant="outline" size="lg" className="flex-1" onClick={() => onPreview(completedUntil)}>
              <IconArrowBackUp data-icon="inline-start" />
              Back to step {completedUntil + 1}
            </Button>
          ) : (
            <Button size="lg" className="flex-1" onClick={onNext}>
              {allDone ? <IconConfetti data-icon="inline-start" /> : <IconCheck data-icon="inline-start" stroke={2.5} />}
              {allDone ? 'View summary' : isLast ? 'Finish' : 'Mark done'}
            </Button>
          )}
          {!allDone && (
            <Button variant="outline" size="icon-lg" onClick={() => onPreview(viewStep + 1)} disabled={viewStep >= total - 1} aria-label="Next step">
              <IconChevronRight />
            </Button>
          )}
        </div>
      </footer>
    </section>
  )
}
