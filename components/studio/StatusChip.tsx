'use client'

import { Button } from '@/components/ui/button'

import { TodoMark } from './Inline'
import { todoItems } from './TodoBar'

import type { StudioPattern } from '@/lib/studio/patterns'

/** "• 4 to fill in", "All filled in · Publish" or "Published": opens the last check */
export function StatusChip({ pattern, onClick, className }: { pattern: StudioPattern; onClick: () => void; className?: string }) {
  const left = todoItems(pattern).length
  return (
    <Button variant="outline" size="sm" onClick={onClick} className={className}>
      {pattern.publishedAt ? 'Published' : left === 0 ? 'All filled in · Publish' : <TodoMark>{`${left} to fill in`}</TodoMark>}
    </Button>
  )
}
