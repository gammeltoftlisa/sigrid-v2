'use client'

import { motion, AnimatePresence } from 'motion/react'
import { IconCheck, IconConfetti } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { ease } from '@/components/patterns/reveal'
import type { SewingStep2D } from '@/lib/types'
import { progressStateOf } from '@/components/sewing/progress'
import { StepNav, StepText, StepTip } from './step-parts'

/**
 * The step you're on, answering one question: what do I do now? Only the title, short numbered rows with their
 * measurements and the tip (`step-parts.tsx`). Which step it is, how far you've got and the way to every other step
 * stand at the foot, beside the one main button. No boxes, badges, pictures or dividers inside.
 *
 * Looking at another step is never the same as finishing one: Mark done means only that, so it rests while you look
 * at another step. The count opens All steps, where the step you're on is marked Now.
 *
 * The card fills its column, so the buttons sit in the same place on every step however long the instruction is.
 * When everything is done, the page after the last step says so (`viewStep` is then the number of steps).
 */
export default function StepCard({
  steps,
  viewStep,
  completedUntil,
  garmentName,
  onNext,
  onPreview,
  onList,
  onRow,
}: {
  steps: SewingStep2D[]
  viewStep: number
  completedUntil: number
  garmentName: string
  /** Mark the step you're on done (or open the summary when everything is) */
  onNext: () => void
  /** Show a step without changing progress */
  onPreview: (index: number) => void
  /** Open All steps */
  onList: () => void
  /** Play the step's film from one of its rows. Left out when it isn't said where the rows begin */
  onRow?: (row: number) => void
}) {
  const total = steps.length
  const step = steps[Math.min(viewStep, total - 1)]
  const finished = completedUntil >= total && viewStep >= total
  const state = progressStateOf(viewStep, completedUntil)

  return (
    <section aria-label="This step" className="glass-panel step-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-(--radius) border">
      {/* What to do: the only part that scrolls, when an instruction is long */}
      <div className="container-pad min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={viewStep}
            aria-live="polite"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease }}
            className="flex flex-col gap-4"
          >
            {finished ? (
              <>
                <h2 className="title-lg">{garmentName} is <em className="display-italic">finished</em>.</h2>
                <p className="step-reading text-muted-foreground">All {total} steps are done.</p>
              </>
            ) : (
              <>
                <h2 className="title-lg">
                  {step.title}
                  {state !== 'active' && <span className="sr-only">{state === 'done' ? ', done' : ', still to come'}</span>}
                </h2>
                <StepText onRow={onRow}>{step.instruction}</StepText>
                {step.tip && <StepTip>{step.tip}</StepTip>}
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <footer className="container-foot flex items-center gap-2">
        <Button size="lg" className="min-w-0 flex-1" onClick={onNext} disabled={!finished && viewStep !== completedUntil}>
          {finished ? <IconConfetti data-icon="inline-start" /> : <IconCheck data-icon="inline-start" stroke={2.5} />}
          {finished ? 'View summary' : 'Mark done'}
        </Button>
        <StepNav at={viewStep} total={total} done={completedUntil} onGo={onPreview} onList={onList} />
      </footer>
    </section>
  )
}
