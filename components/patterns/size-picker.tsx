'use client'

import { cn } from 'cn'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { euSizes } from '@/lib/sizes'
import type { StandardSize } from '@/lib/types'

/**
 * Pick one letter size: a ToggleGroup of outline toggles, one line each (the letter, then in grey the EU number, or
 * for things that aren't worn their finished size). Always the letter, as everywhere else.
 * `current` marks the size a project is already in with a small dot, so it stays recognisable while choosing another.
 */
export function SizePicker({
  sizes,
  value,
  onValueChange,
  current,
  label = 'Size',
  details,
}: {
  sizes: StandardSize[]
  value: StandardSize | null
  onValueChange: (size: StandardSize) => void
  current?: StandardSize
  label?: string
  /** The second line instead of the EU size, such as the finished size */
  details?: Partial<Record<StandardSize, string>>
}) {
  return (
    <div className="@container w-full">
    <ToggleGroup
      aria-label={label}
      variant="outline"
      spacing={2}
      value={value ? [value] : []}
      onValueChange={(next) => next[0] && onValueChange(next[0] as StandardSize)}
      // Up to five sizes share one row, so none is left alone on a second; more wrap in fours, then sevens
      className={cn('grid w-full gap-2', sizes.length <= 5 ? '' : 'grid-cols-4 @xl:grid-cols-7')}
      style={sizes.length <= 5 ? { gridTemplateColumns: `repeat(${sizes.length}, minmax(0, 1fr))` } : undefined}
    >
      {sizes.map((s) => (
        <ToggleGroupItem
          key={s}
          value={s}
          aria-label={`Size ${s}, ${details?.[s] ?? `EU ${euSizes[s]}`}${current === s ? ', current size' : ''}`}
          // A finished size (a bag's "20 × 12 × 12 cm") is too long for one line: the letter over it, a 48px tile
          className={cn('w-full min-w-0 px-2', details?.[s] ? 'h-12 flex-col gap-0' : 'gap-1.5')}
        >
          <span>{s}</span>
          <span className="truncate text-xs text-muted-foreground tabular-nums">{details?.[s] ?? euSizes[s]}</span>
          {current === s && <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-foreground" />}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
    </div>
  )
}
