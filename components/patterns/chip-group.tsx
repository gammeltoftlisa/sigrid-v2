'use client'

import { cn } from 'cn'

import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'

/**
 * A row of choice chips: a ToggleGroup of outline toggles, 8px apart. The chosen ones are white with a 1px ink line.
 * Single choice by default; `multiple` lets several be on at once. Up to about six options; more belong in a Select.
 */
export function ChipGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
  multiple,
  className,
}: {
  /** Accessible name for the group */
  label: string
  options: readonly { value: T; label: React.ReactNode }[]
  value: T[]
  onValueChange: (value: T[]) => void
  multiple?: boolean
  className?: string
}) {
  return (
    <ToggleGroup
      aria-label={label}
      variant="outline"
      multiple={multiple}
      spacing={2}
      value={value}
      onValueChange={(next) => (multiple || next.length > 0) && onValueChange(next as T[])}
      className={cn('flex flex-wrap', className)}
    >
      {options.map((o) => (
        <ToggleGroupItem
          key={o.value}
          value={o.value}
        >
          {o.label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  )
}
