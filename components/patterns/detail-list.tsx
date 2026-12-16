import { cn } from 'cn'

/** Label–value pairs as quiet rows with a line between, e.g. a product's details or company details. Placeholder values (in [brackets]) show in muted italics. */
export function DetailList({ items, className }: { items: { label: string; value: string }[]; className?: string }) {
  return (
    <dl className={cn('detail-list flex flex-col text-sm', className)}>
      {items.map((r) => (
        <div key={r.label} className="flex flex-col gap-1 py-3 sm:flex-row sm:gap-4">
          <dt className="shrink-0 text-muted-foreground sm:w-40">{r.label}</dt>
          <dd className={r.value.startsWith('[') ? 'text-muted-foreground italic' : undefined}>{r.value}</dd>
        </div>
      ))}
    </dl>
  )
}
