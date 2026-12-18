'use client'

import { IconMinus, IconPlus } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'

/**
 * How much of one thing: − value + in one quiet pill, 32px like every small control in a row.
 * The value says its unit ("1.5 m", "2"), so nothing else has to explain it.
 */
export function QuantityStepper({
  value,
  label,
  lessLabel,
  moreLabel,
  canLess,
  onLess,
  onMore,
}: {
  /** What's shown between the buttons, with its unit */ value: string
  /** What the group is about, for screen readers: "Length of Washed linen" */ label: string
  lessLabel: string
  moreLabel: string
  canLess: boolean
  onLess: () => void
  onMore: () => void
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex h-8 items-center rounded-full border border-(--field-line-in)">
      <Button variant="ghost" size="icon-sm" aria-label={lessLabel} disabled={!canLess} onClick={onLess}>
        <IconMinus />
      </Button>
      <span className="min-w-12 text-center text-xs font-medium tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button variant="ghost" size="icon-sm" aria-label={moreLabel} onClick={onMore}>
        <IconPlus />
      </Button>
    </div>
  )
}
