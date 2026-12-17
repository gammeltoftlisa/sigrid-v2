'use client'

import { useId } from 'react'
import { motion } from 'motion/react'
import { cn } from 'cn'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export interface PageTab<T extends string> {
  value: T
  label: string
  content: React.ReactNode
}

/**
 * Parts of one page, one at a time (You: Details, Tools, Patterns). Words on the page over one 1px stroke with
 * round ends; the chosen word is ink and medium, the rest muted. A 1px ink line under the chosen word glides to the
 * next one on the navigation's spring. Arrow keys move between tabs. Not for filtering: that's CategoryTabs.
 */
export function PageTabs<T extends string>({
  tabs,
  value,
  onValueChange,
  label,
  className,
}: {
  tabs: PageTab<T>[]
  value: T
  onValueChange: (value: T) => void
  label: string
  className?: string
}) {
  const line = useId()
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as T)} className={cn('gap-(--grid-gutter)', className)}>
      <TabsList variant="line" aria-label={label} className="page-tabs">
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value} className="page-tab">
            {t.label}
            {t.value === value && (
              <motion.span
                layoutId={line}
                aria-hidden
                className="page-tab-line"
                transition={{ type: 'spring', bounce: 0.22, duration: 0.5 }}
              />
            )}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map((t) => (
        <TabsContent key={t.value} value={t.value} className="flex flex-col gap-(--grid-gutter)">
          {t.content}
        </TabsContent>
      ))}
    </Tabs>
  )
}
