import { ActionBar } from '@/components/patterns/action-bar'
import { DetailList } from '@/components/patterns/detail-list'

/**
 * One layout for every product page: a pattern (/garment/[id]), a shop product (/fabric/[shop]/[handle]) and the
 * studio's pattern page, which is the pattern page written in place. It follows the usual product-page order:
 * what it is and what it costs first, the choice you make, then the details, and the one main action always in
 * reach.
 *
 *   ┌ breadcrumbs ─────────────────────────────── aside ┐   the way back, above the photo, as on every deeper page
 *   │ photo (sticky,        │ ┌─────────────────────────┐ │   the first container: who made it, the name (h1,
 *   │  the screen's height) │ │ kicker · maker or shop  │ │   title-compact), the price (title-lg) and what it is,
 *   │                       │ │ Title                   │ │   then its description (`about`: ReadMore) and any
 *   │                       │ │ €12        meta         │ │   choice (`buy`: size, colour)
 *   │                       │ │ About it, two lines…    │ │
 *   │                       │ │ [ size / colour ]       │ │
 *   │                       │ └─────────────────────────┘ │
 *   │                       │   Level          Beginner   │   `facts`: on the page, lined up with the text above
 *   │                       │ children: What you need…    │   further containers
 *   │                       │ ┌ [   Start sewing · €8   ] ┐│   `action`: the one main button, in a glass bar that
 *   │                       │ └─────────────────────────┘ │   stays at the foot of the screen, level with the photo
 *   └ more: related products ────────────────────────────┘
 *
 * The column scrolls; only the photo stays. On phones the action floats above the tab bar (ActionBar) instead.
 */
export function ProductDetail({
  breadcrumbs,
  aside,
  photo,
  header,
  buy,
  action,
  facts,
  about,
  children,
  more,
}: {
  breadcrumbs: React.ReactNode
  aside?: React.ReactNode
  photo: React.ReactNode
  header: { kicker?: React.ReactNode; title: React.ReactNode; price: React.ReactNode; meta?: React.ReactNode }
  /** In the first container, under the description: any choice (size, colour) */
  buy?: React.ReactNode
  /** The one main button. It stays in reach: at the foot of the screen beside the photo, above the tab bar on phones */
  action?: React.ReactNode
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
          <section aria-labelledby="product-name" className="product-buy">
            <header className="flex flex-col gap-2">
              {header.kicker}
              {typeof header.title === 'string' ? (
                <h1 id="product-name" className="title-compact">
                  {header.title}
                </h1>
              ) : (
                <div id="product-name">{header.title}</div>
              )}
            </header>
            {/* The price, and under it what you get for it */}
            <div className="flex flex-col gap-1">
              <p className="title-lg tabular-nums">{header.price}</p>
              {header.meta && <div className="text-sm text-muted-foreground">{header.meta}</div>}
            </div>
            {about && <div className="product-about">{about}</div>}
            {buy}
          </section>
          {facts && facts.length > 0 && (
            <section aria-label="Details" className="container-x">
              <DetailList items={facts} />
            </section>
          )}
          {children}
          {action && <div className="product-action glass rounded-pane p-3">{action}</div>}
        </div>
      </div>
      {action && <ActionBar>{action}</ActionBar>}
      {more && <div className="product-detail-more">{more}</div>}
    </div>
  )
}
