/**
 * One layout for every product page: a pattern (/garment/[id]) and a shop product (/fabric/[shop]/[handle]).
 * The photos on the left, from the top of the rail to its bottom; the details on the right filling their column,
 * so both pages have the same edges. Phones: the way back, the photo, then the details. Anything related goes under.
 *
 *   breadcrumbs  the way back
 *   aside        a quick action beside the breadcrumbs (the bag), optional
 *   photo        the gallery
 *   header       kicker (maker or shop), the name, the price, one line of meta
 *   children     the rest of the details, in this order: facts, the main action, what's in it, about it
 *   more         a ProductGrid of related products
 */
export function ProductDetail({
  breadcrumbs,
  aside,
  photo,
  header,
  children,
  more,
}: {
  breadcrumbs: React.ReactNode
  aside?: React.ReactNode
  photo: React.ReactNode
  header: { kicker?: React.ReactNode; title: string; price: React.ReactNode; meta?: React.ReactNode }
  children: React.ReactNode
  more?: React.ReactNode
}) {
  const top = (
    <div className="flex min-h-10 items-center justify-between gap-3">
      {breadcrumbs}
      {aside}
    </div>
  )
  return (
    <div className="product-detail">
      <div className="product-detail-top md:hidden">{top}</div>
      <div className="product-detail-layout">
        <div className="product-detail-photo">{photo}</div>
        <div className="product-detail-info">
          <div className="hidden md:block">{top}</div>
          <header className="flex flex-col gap-3">
            {header.kicker}
            {/* Smaller than a page hero: it shares the screen with the photo */}
            <h1 className="title-compact">{header.title}</h1>
            <div className="flex flex-col gap-1">
              <p className="title-md tabular-nums">{header.price}</p>
              {header.meta && <p className="text-xs text-muted-foreground">{header.meta}</p>}
            </div>
          </header>
          {children}
        </div>
      </div>
      {more && <div className="product-detail-more">{more}</div>}
    </div>
  )
}

/** Three short facts in a row between two lines: level, time, sizes; or material, width, weight */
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

/** Reading text about the product, straight on the page under a small title */
export function ProductAbout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="flex max-w-prose flex-col gap-3">
      <h2 className="title-sm">{title}</h2>
      <div className="flex flex-col gap-3 text-base text-muted-foreground">{children}</div>
    </section>
  )
}
