import { ActionBar } from '@/components/patterns/action-bar'
import { DetailList } from '@/components/patterns/detail-list'
import { Panel } from '@/components/patterns/panel'

type Fact = { label: string; value: React.ReactNode }

/**
 * One layout for every product page: a pattern (/garment/[id]), a shop product (/fabric/[shop]/[handle]) and the
 * studio's pattern page, which is the pattern page written in place. Each block answers one question, in the order
 * a person asks them, so nothing is there without a reason:
 *
 *   ┌ breadcrumbs ─────────────────────────────── aside ┐   the way back, above the photo
 *   │ photo (sticky, │ ┌ the buy box ──────────────────┐ │
 *   │  the screen's  │ │ (o) Mia Johansson             │ │   who made it: trust first
 *   │  height)       │ │ Cap-Sleeve Button Top         │ │   what it is (h1)
 *   │                │ │ €12                           │ │   and what it costs, read with the name
 *   │                │ │ Level    Time      Sizes      │ │   `summary`: can I do this? three facts, no more
 *   │                │ │ [ size / colour ]             │ │   `buy`: any choice, right before acting on it
 *   │                │ │ [     Get the pattern     ]   │ │   `action`: one button, and under it one quiet line
 *   │                │ │  A PDF to print at home…      │ │   on what you get when you press it
 *   │                │ └───────────────────────────────┘ │
 *   │                │ `status`: your project, if started│   once yours, how far you are comes next
 *   │                │ ┌ About this pattern ───────────┐ │   `about` (+ `details`): for whoever wants to know more
 *   │                │ └───────────────────────────────┘ │
 *   │                │ children: What you need…          │   the last question before buying
 *   └ more: related products ───────────────────────────┘
 *
 * The column scrolls; only the photo stays. On phones the action rides above the tab bar instead (ActionBar),
 * because the buy box scrolls away: `barAction` there, with the price in it, since the price has scrolled away too.
 */
export function ProductDetail({
  breadcrumbs,
  aside,
  photo,
  header,
  summary,
  buy,
  action,
  barAction,
  status,
  about,
  aboutTitle = 'About it',
  details,
  children,
  more,
}: {
  breadcrumbs: React.ReactNode
  aside?: React.ReactNode
  photo: React.ReactNode
  header: { kicker?: React.ReactNode; title: React.ReactNode; price: React.ReactNode; meta?: React.ReactNode }
  /** The facts you decide by, at most three (level, time, sizes; fibre, width), in the buy box */
  summary?: Fact[]
  /** In the buy box, right above the action: any choice (size, colour) */
  buy?: React.ReactNode
  /** The main button (and a second one beside it). In the buy box from md; above the tab bar on phones */
  action?: React.ReactNode
  /** The phone's bar instead of `action`, when it needs to say more there (the price) */
  barAction?: React.ReactNode
  /** Straight under the buy box: what's yours of it already (a started project) */
  status?: React.ReactNode
  /** The description: ReadMore, or the studio's field. In its own container under the buy box */
  about?: React.ReactNode
  aboutTitle?: string
  /** Every other detail, as label and value, in the About container under the description */
  details?: Fact[]
  children?: React.ReactNode
  more?: React.ReactNode
}) {
  const hasDetails = !!details && details.length > 0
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
              <p className="title-lg tabular-nums">{header.price}</p>
              {header.meta && <div className="text-sm text-muted-foreground">{header.meta}</div>}
            </header>
            {summary && summary.length > 0 && <ProductFacts items={summary} />}
            {buy}
            {action && <div className="product-action">{action}</div>}
          </section>
          {status}
          {(about || hasDetails) && (
            <Panel label={aboutTitle}>
              <div className="flex flex-col gap-4">
                {about && <div className="product-about">{about}</div>}
                {hasDetails && <DetailList items={details!} />}
              </div>
            </Panel>
          )}
          {children}
        </div>
      </div>
      {(barAction ?? action) && <ActionBar>{barAction ?? action}</ActionBar>}
      {more && <div className="product-detail-more">{more}</div>}
    </div>
  )
}

/**
 * The few facts you decide by, side by side: each a small soft tile, a label over its value, read in one glance.
 * Values are kept short (sizes as letters) so each stays on one line.
 *
 *   ╭ Level ───────╮ ╭ Time ──────╮ ╭ Sizes ─╮
 *   │ Intermediate │ │ 5–6 hours  │ │ XS–XL  │
 *   ╰──────────────╯ ╰────────────╯ ╰────────╯
 */
export function ProductFacts({ items }: { items: Fact[] }) {
  return (
    // Each tile as wide as its value needs, the room left shared out, so "Intermediate" never gets cut on a phone
    <dl className="flex flex-wrap gap-2">
      {items.slice(0, 3).map((f) => (
        <div key={f.label} className="flex flex-auto flex-col gap-1 rounded-(--card-radius) bg-(--soft-fill) px-3 py-2.5">
          <dt className="text-xs text-muted-foreground">{f.label}</dt>
          <dd className="text-sm font-medium whitespace-nowrap tabular-nums">{f.value}</dd>
        </div>
      ))}
    </dl>
  )
}
