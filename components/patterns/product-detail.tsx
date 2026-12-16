/**
 * One layout for every product page: a pattern (/garment/[id]), a shop product (/fabric/[shop]/[handle]) and the
 * studio's pattern page, which is the pattern page written in place.
 *
 *   ┌ breadcrumbs ─────────────────────────────── aside ┐   the way back, above the photo, as on every deeper page
 *   │ photo (sticky,        │ ┌ details ───────────────┐ │   ONE white container holds every detail, so nothing
 *   │  with the lift)       │ │ kicker · maker or shop  │ │   about the product is written on the page itself:
 *   │                       │ │ Title                   │ │   h1, title-compact
 *   │                       │ │ €12        meta         │ │   the price (title-lg) and what it is
 *   │                       │ │ facts · facts · facts   │ │
 *   │                       │ │ [ Main action ]         │ │   any choice, then the one main button
 *   │                       │ │ ─────────────────────── │ │
 *   │                       │ │ About it · details      │ │   `about`: the description and any detail list
 *   │                       │ └─────────────────────────┘ │
 *   │                       │ children: what's included,  │   other containers: rows that open more
 *   │                       │ where it's from             │
 *   └ more: related products ────────────────────────────┘
 *
 * Text levels, the same on all three: the kicker is the eyebrow, the name the compact page title, the price title-lg,
 * fact labels text-xs muted and their values text-sm medium, reading text text-base muted.
 */
export function ProductDetail({
  breadcrumbs,
  aside,
  photo,
  header,
  buy,
  facts,
  about,
  children,
  more,
}: {
  breadcrumbs: React.ReactNode
  aside?: React.ReactNode
  photo: React.ReactNode
  header: { kicker?: React.ReactNode; title: React.ReactNode; price: React.ReactNode; meta?: React.ReactNode }
  /** In the buy box under the price and facts: any choice (size, colour), then the main button (desktop) */
  buy?: React.ReactNode
  /** Up to three short facts, inside the buy box */
  facts?: { label: string; value: React.ReactNode }[]
  /** The description and any detail list: inside the same container, under a line */
  about?: React.ReactNode
  children?: React.ReactNode
  more?: React.ReactNode
}) {
  return (
    <div className="product-detail">
      <div className="product-detail-top">
        {breadcrumbs}
        {aside}
      </div>
      <div className="product-detail-layout">
        <div className="product-detail-photo">{photo}</div>
        <div className="product-detail-info">
          <section aria-label="Details" className="product-buy">
            <header className="flex flex-col gap-2">
              {header.kicker}
              {typeof header.title === 'string' ? <h1 className="title-compact">{header.title}</h1> : header.title}
            </header>
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="title-lg tabular-nums">{header.price}</p>
              {header.meta && <div className="text-xs text-muted-foreground">{header.meta}</div>}
            </div>
            {facts && facts.length > 0 && <ProductFacts items={facts} />}
            {buy}
            {about && <div className="product-about divider-top flex flex-col gap-4 pt-4">{about}</div>}
          </section>
          {children}
        </div>
      </div>
      {more && <div className="product-detail-more">{more}</div>}
    </div>
  )
}

/** Up to three short facts in a row under a hairline: level, time, sizes; or material, width, weight */
export function ProductFacts({ items }: { items: { label: string; value: React.ReactNode }[] }) {
  return (
    <dl className="product-facts">
      {items.map((f) => (
        <div key={f.label} className="flex min-w-0 flex-col gap-1">
          <dt className="text-xs text-muted-foreground">{f.label}</dt>
          <dd className="text-sm font-medium tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Reading text about the product under a small title, inside the details container (ProductDetail's `about`) */
export function ProductAbout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex max-w-prose flex-col gap-2">
      <h2 className="title-sm">{title}</h2>
      <div className="flex flex-col gap-3 text-base text-muted-foreground">{children}</div>
    </section>
  )
}
