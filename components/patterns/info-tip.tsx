'use client'

import { useState } from 'react'
import { IconInfoCircle } from '@tabler/icons-react'
import { cn } from 'cn'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'

/**
 * What a field or setting means, kept out of the way: a small (i) beside its label that explains on hover or
 * keyboard focus, and on a tap on touch screens. Never put explaining text under a field; put it here.
 */
export function InfoTip({ children, label = 'What this means', className }: { children: React.ReactNode; label?: string; className?: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger
        type="button"
        aria-label={label}
        onClick={(e) => {
          // A tap on a touch screen opens it; hover and focus already do on a laptop
          e.preventDefault()
          setOpen((o) => !o)
        }}
        className={cn(
          // Quieter than the label it explains (still 3:1 on every surface), full strength under the pointer or focus
          'info-tip inline-flex size-5 shrink-0 items-center justify-center rounded-full text-muted-foreground/70 transition-colors outline-none hover:text-foreground focus-visible:text-foreground',
          className,
        )}
      >
        <IconInfoCircle className="size-4" stroke={1.5} aria-hidden />
      </TooltipTrigger>
      <TooltipContent side="top" className="max-w-64 text-pretty">
        {children}
      </TooltipContent>
    </Tooltip>
  )
}

/** A label with its InfoTip right after it: for fields and settings that need a word of explaining */
export function LabelWithTip({ children, tip, className }: { children: React.ReactNode; tip?: React.ReactNode; className?: string }) {
  return (
    <span className={cn('inline-flex min-w-0 items-center gap-1', className)}>
      {children}
      {tip && <InfoTip>{tip}</InfoTip>}
    </span>
  )
}
