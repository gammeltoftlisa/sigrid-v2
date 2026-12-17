'use client'

import { cn } from 'cn'

import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

export interface PageTab<T extends string> {
  value: T
  label: string
  content: React.ReactNode
}

/**
 * Parts of one page, one at a time (You: Details, Tools, Patterns). Tabs, line variant: words on the page over one
 * 1px stroke; the chosen word is ink, the rest muted, and a 1px ink line glides under the chosen one. Arrow keys move
 * between tabs. Not for filtering: that's CategoryTabs.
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
  return (
    <Tabs value={value} onValueChange={(v) => onValueChange(v as T)} className={cn('gap-(--grid-gutter)', className)}>
      <TabsList variant="line" aria-label={label}>
        {tabs.map((t) => (
          <TabsTrigger key={t.value} value={t.value}>
            {t.label}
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
