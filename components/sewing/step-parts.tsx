'use client'

import type { ReactNode } from 'react'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'

import { ProgressSegments } from '@/components/patterns/progress-segments'
import { Button } from '@/components/ui/button'
import { textRows } from '@/lib/guide-parts'

/**
 * The parts of a guide step, each with one look, shared by the sewer's `StepCard` and the studio's write-in-place card.
 * The card holds only what to do; where you are stands at the foot, with the buttons that move you:
 *
 *   Title                       what to do
 *   (1)  Do this.               StepText: one short row per action, the measurements in medium weight. The number
 *   (2)  Then this, 1.5 cm.     is a button: it plays the film from there
 *   A piece of advice.          StepTip
 *
 *   Step 5 of 21 ›              StepFoot
 *   ━━━━━───────────────
 *   ‹  [ ✓ Mark done ]  ›
 */

/** `**1.5 cm**` in medium weight: only measurements and what's easy to miss. A measurement never breaks over two lines */
const marked = (text: string) =>
  text.split('**').map((part, i) => (i % 2 ? <strong key={i} className="font-medium tabular-nums">{part.replace(/ (?=×|cm|mm)|(?<=×) /g, '\u00a0')}</strong> : part))

/**
 * What to do. Each line of the text is one action: several are numbered, a single one is just a sentence.
 * `onRow`: plays the step's film from a row. Without it (no film, or it isn't said where its rows begin) the numbers are only numbers
 */
export function StepText({ children, onRow }: { children: string; onRow?: (row: number) => void }) {
  const rows = textRows(children)
  if (rows.length < 2) return <p className="step-reading max-w-prose">{marked(rows[0] ?? '')}</p>
  return (
    <ol role="list" className="step-text step-reading max-w-prose">
      {rows.map((row, i) => (
        <li key={i}>
          {onRow ? (
            <Button variant="outline" size="icon-sm" className="tabular-nums" aria-label={`Play the film from ${i + 1}`} onClick={() => onRow(i)}>
              {i + 1}
            </Button>
          ) : (
            <span className="icon-bubble size-8 text-sm font-medium tabular-nums">{i + 1}</span>
          )}
          <span>{marked(row)}</span>
        </li>
      ))}
    </ol>
  )
}

/** Under the rows, never behind a tap. Read out as a tip, since its look is only a quieter text */
export function StepTip({ children }: { children: React.ReactNode }) {
  return <aside aria-label="Tip" className="max-w-prose text-sm text-muted-foreground">{children}</aside>
}

/**
 * The foot of the step card, the same on every step: which step this is and how far you've got, as a line the whole way
 * across, then ‹ the one main action ›. Pressing the count opens the whole list
 */
export function StepFoot({ at, total, done, what = 'step', onGo, onList, children, after }: { /** Index of the one on screen */ at: number; total: number; /** How many are done; left out where nothing is (the studio) */ done?: number; what?: string; onGo: (index: number) => void; onList: () => void; /** The main button */ children: ReactNode; /** A second action under the row */ after?: ReactNode }) {
  const number = Math.min(at + 1, total)
  const name = `${what[0].toUpperCase()}${what.slice(1)}`
  return (
    <footer className="container-foot flex flex-col gap-3">
      {/* On a phone the line stands beside the words, so the step's rows keep their room */}
      <div className="flex items-center gap-3 md:flex-col md:items-stretch md:gap-2">
        {/* As tall as its words, so the line stands right under them; what you press is taller */}
        <div className="-my-1.5 -ml-3 flex shrink-0 max-md:-mr-3 pointer-coarse:-my-2.5">
          <Button variant="ghost" size="sm" onClick={onList} aria-label={`${name} ${number} of ${total}${done === undefined ? '' : `, ${Math.min(done, total)} done`}. All ${what}s`}>
            <span className="step-count tabular-nums">{name} {number} of {total}</span>
            <IconChevronRight data-icon="inline-end" />
          </Button>
        </div>
        {done !== undefined && <ProgressSegments label="Progress through the guide" valueText={`${Math.min(done, total)} of ${total} steps done`} segments={[{ key: 'all', size: total, done }]} className="max-md:flex-1" />}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="icon" onClick={() => onGo(at - 1)} disabled={at <= 0} aria-label={`Previous ${what}`}>
          <IconChevronLeft />
        </Button>
        {children}
        <Button variant="outline" size="icon" onClick={() => onGo(at + 1)} disabled={at >= (done !== undefined && done >= total ? total : total - 1)} aria-label={`Next ${what}`}>
          <IconChevronRight />
        </Button>
      </div>
      {after}
    </footer>
  )
}
