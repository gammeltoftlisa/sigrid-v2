'use client'

import { motion, AnimatePresence } from 'motion/react'
import { IconArrowBackUp, IconCheck, IconChevronLeft, IconChevronRight, IconConfetti } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { ProgressSegments } from '@/components/patterns/progress-segments'
import { ease } from '@/components/patterns/reveal'
import { rowPictures } from '@/lib/guide-parts'
import type { GarmentGuide, SewingStep2D } from '@/lib/types'
import { progressStateOf } from '@/components/sewing/progress'
import { StepCount, StepText, StepTip } from './step-parts'

/**
 * The step you're on, answering one question: what do I do now? The title, short numbered rows with their
 * measurements, and one button (`step-parts.tsx`). Everything else is small and grey and in the same place on every
 * step: which step this is above the title, the tip under the rows, one thin line for how far you've got. No boxes,
 * badges or dividers inside. Stages are in All steps, and what the whole make needs is in Details.
 *
 * Looking at another step is never the same as finishing one: the line above the title says it's done or still to
 * come, and the main button takes you back to the step you're on instead of marking anything.
 *
 * The card fills its column, so the buttons sit in the same place on every step however long the instruction is.
 */
export default function StepCard({
  steps,
  parts,
  viewStep,
  completedUntil,
  garmentName,
  onNext,
  onPreview,
}: {
  steps: SewingStep2D[]
  /** The guide's parts: a small picture stands beside the row that first names one */
  parts?: GarmentGuide['parts']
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
                  <StepCount step={viewStep + 1} total={total}>{state === 'done' ? 'done' : state === 'upcoming' ? 'still to come' : undefined}</StepCount>
                  <h2 className="title-lg">{step.title}</h2>
                  <StepText steps={steps} pictures={rowPictures(steps, viewStep, parts)}>{step.instruction}</StepText>
                </div>
                {step.tip && <StepTip>{step.tip}</StepTip>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* How far you've got, right above the button that moves it */}
      <footer className="container-foot flex flex-col gap-4">
        <ProgressSegments
          label="Progress through the guide"
          valueText={`${Math.min(completedUntil, total)} of ${total} steps done`}
          segments={[{ key: 'all', size: total, done: completedUntil }]}
        />
        <div className="flex items-center gap-2">
          {!allDone && (
            <Button variant="outline" size="icon" onClick={() => onPreview(viewStep - 1)} disabled={viewStep === 0} aria-label="Previous step">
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
            <Button variant="outline" size="icon" onClick={() => onPreview(viewStep + 1)} disabled={viewStep >= total - 1} aria-label="Next step">
              <IconChevronRight />
            </Button>
          )}
        </div>
      </footer>
    </section>
  )
}
