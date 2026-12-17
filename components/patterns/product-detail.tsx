import { DetailList } from '@/components/patterns/detail-list'

/**
 * One layout for every product page: a pattern (/garment/[id]), a shop product (/fabric/[shop]/[handle]) and the
 * studio's pattern page, which is the pattern page written in place.
 *
 *   ┌ breadcrumbs ─────────────────────────────── aside ┐   the way back, above the photo, as on every deeper page
 *   │ photo (sticky,        │ ┌ details ───────────────┐ │   ONE white container holds every detail, so nothing
 *   │  with the lift)       │ │ kicker · maker or shop  │ │   about the product is written on the page itself:
 *   │                       │ │ Title                   │ │   h1, title-compact
 *   │                       │ │ About it, two lines…    │ │   `about`: the maker's or shop's own words (ReadMore)
 *   │                       │ │ €12        meta         │ │   the price (title-lg) and what it is
 *   │                       │ │ [ Main action ]         │ │   any choice, then the one main button
 *   │                       │ │ ─────────────────────── │ │
 *   │                       │ │ Details                 │ │   `facts`: every detail, and only here
 *   │                       │ └─────────────────────────┘ │
 *   │                       │ children: what's included,  │   other containers: rows that open more
 *   │                       │ where it's from             │
 *   └ more: related products ────────────────────────────┘
 *
 * Text levels, the same on all three: the kicker is the eyebrow, the name the compact page title, the price title-lg,
 * reading text text-base muted, Details title-sm over a DetailList.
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
  /** Every detail (material, width, level, sizes…), listed under Details at the bottom of the container */
  facts?: { label: string; value: string }[]
  /** The description, right under the title: ReadMore, or the studio's field */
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
            {about && <div className="product-about">{about}</div>}
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="title-lg tabular-nums">{header.price}</p>
              {header.meta && <div className="text-xs text-muted-foreground">{header.meta}</div>}
            </div>
            {buy}
            {facts && facts.length > 0 && (
              <section className="divider-top flex flex-col gap-2 pt-4">
                <h2 className="title-sm">Details</h2>
                <DetailList items={facts} />
              </section>
            )}
          </section>
          {children}
        </div>
      </div>
      {more && <div className="product-detail-more">{more}</div>}
    </div>
  )
}
