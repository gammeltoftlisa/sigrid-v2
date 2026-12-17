import { cn } from 'cn'

/**
 * Label–value pairs as quiet rows with a line between: the question on the left, the answer on the right, on every
 * screen. A product's details, what a pattern needs, company details. Placeholder values (in [brackets]) show in
 * muted italics.
 */
export function DetailList({ items, className }: { items: { label: string; value: React.ReactNode }[]; className?: string }) {
  return (
    <dl className={cn('detail-list flex flex-col text-sm', className)}>
      {items.map((r) => (
        <div key={r.label} className="flex items-baseline justify-between gap-4 py-3">
          <dt className="shrink-0 text-muted-foreground">{r.label}</dt>
          <dd className={cn('min-w-0 text-right', typeof r.value === 'string' && r.value.startsWith('[') && 'text-muted-foreground italic')}>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
