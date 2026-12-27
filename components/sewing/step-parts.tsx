'use client'

import { useDark } from '@/hooks/use-dark'
import { partSrc, textRows, type PartState } from '@/lib/guide-parts'
import type { SewingStep2D } from '@/lib/types'

/**
 * The parts of a guide step, each with one look, shared by the sewer's `StepCard` and the studio's write-in-place card.
 * Only the title and the rows are ink; the rest is small and grey, with no boxes, icons or lines of its own:
 *
 *   Step 5 of 21              StepCount
 *   Title                     what to do
 *   1  Do this.               StepText: one short row per action, the measurements in medium weight,
 *                             and a small picture of a part where it's first named
 *   2  Then this, 1.5 cm.
 *   A piece of advice.        StepTip
 */
export function StepCount({ step, total, children }: { step: number; total: number; children?: string }) {
  return <p className="text-sm text-muted-foreground tabular-nums">Step {step} of {total}{children && `, ${children}`}</p>
}

/** `**1.5 cm**` in medium weight: only measurements and what's easy to miss. A measurement never breaks over two lines */
const marked = (text: string) =>
  text.split('**').map((part, i) => (i % 2 ? <strong key={i} className="font-medium tabular-nums">{part.replace(/ (?=×|cm|mm)|(?<=×) /g, '\u00a0')}</strong> : part))

/** What to do. Each line of the text is one action: several are numbered, a single one is just a sentence */
export function StepText({ children, steps = [], pictures = [] }: { children: string; steps?: SewingStep2D[]; /** Per row: the parts it's about (`rowPictures`) */ pictures?: PartState[][] }) {
  const dark = useDark()
  const rows = textRows(children)
  const shown = (row: number) =>
    dark !== undefined && !!pictures[row]?.length && (
      <span className="flex gap-1">
        {pictures[row].map(({ id, step }) => (
          // eslint-disable-next-line @next/next/no-img-element -- small, already the right size; the row says what it is
          <img key={id} src={partSrc(steps[step], id, { dark, near: true })} alt="" className="step-picture" />
        ))}
      </span>
    )
  if (rows.length < 2) {
    return (
      <div className="flex max-w-prose items-start justify-between gap-2">
        <p className="text-base leading-relaxed">{marked(rows[0] ?? '')}</p>
        {shown(0)}
      </div>
    )
  }
  return (
    <ol role="list" className="step-text max-w-prose text-base">
      {rows.map((row, i) => (
        <li key={i}><span>{marked(row)}</span>{shown(i)}</li>
      ))}
    </ol>
  )
}

/** Under the rows, never behind a tap. Read out as a tip, since its look is only a quieter text */
export function StepTip({ children }: { children: React.ReactNode }) {
  return <aside aria-label="Tip" className="max-w-prose text-sm text-muted-foreground">{children}</aside>
}
