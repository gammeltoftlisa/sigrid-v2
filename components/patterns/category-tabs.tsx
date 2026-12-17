'use client'

import { cn } from 'cn'

import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

/**
 * A segmented control: two or three ways to look at the same thing (Patterns / Makers). Tabs, default variant: one
 * white pill with a 1px stroke; the chosen word sits on a white bubble with a 1px ink line that glides to the next.
 * Hover lays a film on the word under the pointer only. Scrolls sideways on phones. For more options, use a Select.
 */
export function CategoryTabs<T extends string>({
  options,
  value,
  onValueChange,
  label,
  counts,
  className,
}: {
  options: readonly T[]
  value: T
  onValueChange: (value: T) => void
  label: string
  /** Optional number after each tab, e.g. how many results it holds */
  counts?: Partial<Record<T, number>>
  className?: string
}) {
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as T)} className={cn('max-w-full', className)}>
      <TabsList aria-label={label} className="scroll-row max-w-full overflow-x-auto">
        {options.map((o) => (
          <TabsTrigger key={o} value={o} className="shrink-0">
            {o}
            {counts?.[o] !== undefined && <span className="text-muted-foreground tabular-nums">{counts[o]}</span>}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  )
}
