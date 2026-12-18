import Link from 'next/link'
import { IconCheck, IconChevronRight, IconExternalLink } from '@tabler/icons-react'
import { cn } from 'cn'

import { ProgressSegments } from '@/components/patterns/progress-segments'

import { Stipple } from './product-grid'

/**
 * The workspace language of the sewing guide, for every screen:
 * a framed panel with a small-caps header, an optional taupe count and a hairline
 * progress line, then rows; an optional action footer like the guide's "Mark done" bar.
 * Solid by default, for things you read. Pass `glass` only when it holds things you act on.
 */
export function Panel({
  glass = false,
  label,
  description,
  meta,
  progress,
  action,
  footer,
  children,
  className,
  bodyClassName,
}: {
  /** It holds controls: fields, buttons, a list of choices */
  glass?: boolean
  /** Small-caps panel label, e.g. "Your project" */
  label: string
  /** One short line under the title: what the container is for */
  description?: React.ReactNode
  /** Right side of the header, e.g. "5 / 17" */
  meta?: React.ReactNode
  /** 0–100: draws the hairline progress line under the header */
  progress?: number
  /** Small action in the header (button or link) */
  action?: React.ReactNode
  /** Action bar at the bottom of the panel */
  footer?: React.ReactNode
  children: React.ReactNode
  className?: string
  bodyClassName?: string
}) {
  return (
    <section className={cn(glass ? 'glass-panel' : 'product-grid solid-panel', 'flex flex-col overflow-hidden rounded-(--radius) border', className)}>
      {!glass && <Stipple />}
      <header className="container-head flex flex-col justify-center gap-2">
        {/* A wide action (a size switch) goes under the title when the two don't fit on one line */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h2 className="title-md">{label}</h2>
          <div className="flex items-center gap-3">
            {meta !== undefined && <span className="text-xs font-medium text-brand-ink tabular-nums">{meta}</span>}
            {action}
          </div>
        </div>
        {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
        {progress !== undefined && (
          <ProgressSegments label={`${label} progress`} valueText={`${Math.round(progress)}%`} segments={[{ key: 'all', size: 100, done: Math.max(0, progress) }]} />
        )}
      </header>
      <div className={cn('container-body flex min-h-0 flex-col gap-2', bodyClassName)}>{children}</div>
      {footer && <footer className="container-foot mt-auto divider-top">{footer}</footer>}
    </section>
  )
}

export type RowState = 'done' | 'active' | 'upcoming'

/** Round status marker from the guide: done = soft with a check, active = solid, upcoming = a soft fill. */
export function StepDot({ state, children, className }: { state: RowState; children?: React.ReactNode; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        'flex size-7 shrink-0 items-center justify-center rounded-full text-2xs font-medium tabular-nums transition-colors duration-200',
        state === 'done' && 'bg-accent text-primary',
        state === 'active' && 'bg-primary text-primary-foreground',
        state === 'upcoming' && 'bg-(--soft-fill) text-muted-foreground',
        className,
      )}
    >
      {state === 'done' ? <IconCheck className="size-3.5" stroke={2.5} /> : children}
    </span>
  )
}

/**
 * A bordered row inside a Panel: leading marker or icon tile, title (+ detail),
 * right-hand meta. The active row is framed in ink, like the current step in the guide.
 */
export function PanelRow({
  leading,
  title,
  detail,
  meta,
  state = 'upcoming',
  trailing,
  href,
  external,
  onClick,
  className,
}: {
  leading?: React.ReactNode
  title: React.ReactNode
  detail?: React.ReactNode
  meta?: React.ReactNode
  state?: RowState
  trailing?: React.ReactNode
  /** Makes the whole row a link, with a chevron at the end */
  href?: string
  /** The link leaves Sigrid: opens in a new tab, with an outward arrow instead of the chevron */
  external?: boolean
  /** Makes the whole row a button, with a chevron at the end */
  onClick?: () => void
  className?: string
}) {
  const Row = onClick ? 'button' : href ? (external ? 'a' : Link) : 'div'
  return (
    <Row
      href={href as string}
      {...(onClick && { type: 'button' as const, onClick })}
      {...(external && { target: '_blank', rel: 'noopener' })}
      data-state={state}
      {...((href || onClick) && { 'data-control': '' })}
      className={cn(
        'panel-row flex items-center gap-3 rounded-(--control-radius) border px-2.5 py-2.5 transition-colors',
        (href || onClick) && 'press-row group/row w-full text-left outline-none',
        state === 'active' ? 'border-foreground/35 bg-background' : 'bg-card',
        state === 'done' && 'border-transparent',
        className,
      )}
    >
      {leading}
      <div className="flex min-w-0 flex-1 flex-col">
        <span
          className={cn(
            'truncate text-sm',
            state === 'active' && 'font-medium text-foreground',
            state === 'done' && 'text-muted-foreground',
          )}
        >
          {title}
        </span>
        {detail && <span className="line-clamp-2 text-xs text-muted-foreground">{detail}</span>}
      </div>
      {meta !== undefined && (
        <span className={cn('text-xs font-medium tabular-nums', state === 'active' ? 'text-brand-ink' : 'text-muted-foreground')}>{meta}</span>
      )}
      {trailing}
      {href && external && <IconExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden />}
      {(onClick || (href && !external)) && (
        <IconChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover/row:translate-x-0.5" aria-hidden />
      )}
    </Row>
  )
}
