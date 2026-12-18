import { cn } from 'cn'

/** The page's tiny dots, drawn from the pattern that Atmosphere defines for the whole document */
export function Stipple() {
  return (
    <svg aria-hidden className="stipple">
      <rect width="100%" height="100%" fill="url(#stipple-dots)" />
    </svg>
  )
}

/**
 * Products, everywhere the same as in the shop: each a photo on its own with a white container of details under it,
 * the gutter between them and nothing shared round them. With `separate={false}` it's one shared white container,
 * for what isn't a grid of product tiles. Put a `tiles` grid of GarmentCard, FabricCard or MakerCard inside, or use ProjectGrid for projects.
 * Products never sit directly on the background, and never go in a glass Panel.
 */
export function ProductGrid({
  label,
  description,
  meta,
  action,
  separate = true,
  children,
  className,
  ...props
}: {
  /** Each product in a container of its own, with the gutter between them (the default, everywhere). `false` keeps one
   *  shared container, for what isn't a grid of products: an empty state, the one project on Home, the makers */
  separate?: boolean
  /** Small-caps label, e.g. "In progress" */
  label?: string
  /** One short line under the title: what the container is for */
  description?: React.ReactNode
  /** Right side of the label row, e.g. a count */
  meta?: React.ReactNode
  /** A small action at the end of the label row, e.g. a link to see or manage all */
  action?: React.ReactNode
  children: React.ReactNode
  className?: string
} & React.ComponentProps<'section'>) {
  return (
    <section className={cn('product-grid', separate && 'product-grid-separate', className)} {...props}>
      {!separate && <Stipple />}
      {label && (
        <header className="product-grid-header container-head flex flex-col gap-2">
          <div className="flex items-center justify-between gap-3">
            <h2 className="title-md">{label}</h2>
            <div className="flex items-center gap-3">
              {meta !== undefined && <span className="text-xs font-medium text-brand-ink tabular-nums">{meta}</span>}
              {action}
            </div>
          </div>
          {description && <p className="max-w-prose text-sm text-muted-foreground">{description}</p>}
        </header>
      )}
      {children}
    </section>
  )
}

/** The same filled container around one large product photo, as on a garment page */
export function ProductFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('product-grid container-pad', className)}>
      <Stipple />
      {children}
    </div>
  )
}
