'use client'

import Image from 'next/image'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { shippingFor, vatIn, type PricedOrder } from '@/lib/checkout'
import { formatMoney } from '@/lib/fabric/pricing'
import { pricesIncludeVat } from '@/lib/legal'
import { getGarmentById } from '@/lib/data'

const eur = (n: number) => formatMoney(n, 'EUR')
const thumb = 'relative size-12 shrink-0 overflow-hidden rounded-(--thumb-radius) bg-muted'

/** One line of the order: its picture, its name, one quiet detail, its price */
function OrderLine({ picture, name, detail, price }: { picture: React.ReactNode; name: string; detail?: string; price: string }) {
  return (
    <li className="flex items-center gap-3">
      {picture}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="line-clamp-2 text-sm">{name}</span>
        {detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
      <span className="shrink-0 text-sm tabular-nums">{price}</span>
    </li>
  )
}

/** "Add €15.00 for free delivery" until a shop's limit is reached, then "Free delivery from this shop" */
export function freeHint(toFree: number | null, onStandard: boolean): string | null {
  if (toFree === null) return null
  if (toFree > 0) return `Add ${eur(toFree)} for free delivery`
  return onStandard ? 'Free delivery reached' : null
}

/**
 * Your order, on the left and staying in view: only what you're buying, the pattern first, then each shop's things
 * under its name, and the totals at the end. How each shop sends, and what's left for free delivery, is chosen on
 * the right. Everything is paid here, in one payment.
 *
 *   Summary
 *   [img] Toiletry Bag               €8.00
 *         Pattern and guide
 *   Lamazi Fabrics
 *   [img] Washed linen, 0.5 m       €14.50
 *   ─────────────────────────────────────
 *   Subtotal                        €31.50
 *   Delivery                         €8.00
 *   VAT                              €7.90
 *   Total                           €39.50
 */
export function CheckoutSummary({
  order,
  country = 'SE',
  label = 'Summary',
  description,
  action,
  paid = false,
  details,
}: {
  order: PricedOrder
  /** Facts about the order (its number, dates), first, above what was bought */
  details?: React.ReactNode
  /** Already paid (an order's own page): no notes under the groups */
  paid?: boolean
  label?: string
  description?: string
  /** Where it's delivered, for the VAT rate */
  country?: string
  action?: React.ReactNode
}) {
  const delivery = order.shops.reduce((n, s) => n + s.shipping, 0)
  // Orders kept before patterns came in lists had one
  const patterns =
    order.patterns ??
    ((order as { pattern?: PricedOrder['patterns'][number] }).pattern ? [(order as { pattern?: PricedOrder['patterns'][number] }).pattern!] : [])
  return (
    <Panel label={label} description={description}>
      <div className="flex flex-col gap-4">
        {details && <div className="-mb-3">{details}</div>}
        {patterns.length > 0 && (
          <section aria-label="Digital" className={cn('flex flex-col gap-3', details && 'divider-top pt-4')}>
            <Kind name="Digital" note={paid ? undefined : `${patterns.length === 1 ? 'The pattern and its guide are' : 'The patterns and their guides are'} in the app as soon as you’ve paid.`} />
            <ul className="flex flex-col gap-3">
              {patterns.map((p) => {
                const garment = getGarmentById(p.garmentId)
                return (
                  <OrderLine
                    key={p.garmentId}
                    picture={<GarmentImage name={p.name} photoSrc={garment?.photo} sizes="48px" className={thumb} />}
                    name={p.name}
                    detail="Pattern and guide"
                    price={p.price > 0 ? eur(p.price) : 'Free'}
                  />
                )
              })}
            </ul>
          </section>
        )}
        {/* Physical, like Digital: its name, then 12px to what's under it; each shop's name 8px over its things, and a
            line between shops */}
        {order.shops.length > 0 && (
          <div className={cn('flex flex-col gap-3', (patterns.length > 0 || details) && 'divider-top pt-4')}>
            <Kind name="Physical" note={paid ? undefined : 'Sent to your address, a parcel from each shop.'} />
            {order.shops.map((s, i) => (
              <section key={s.sourceId} aria-label={s.shop} className={cn('flex flex-col gap-2', i > 0 && 'divider-top pt-3')}>
                <h4 className="text-xs text-muted-foreground">{s.shop}</h4>
                <ul className="flex flex-col gap-3">
                  {s.items.map((it) => (
                    <OrderLine
                      key={it.listingId}
                      picture={<span className={thumb}>{it.image && <Image src={it.image} alt="" fill sizes="48px" className="object-cover" />}</span>}
                      name={it.title}
                      detail={it.detail}
                      price={eur(it.units * it.unitEur)}
                    />
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
        {/* The totals, the usual way down: Subtotal, Delivery, the VAT included, then Total. Said once, here; Pay
            carries the same total */}
        <dl className="divider-top flex flex-col gap-2 pt-4 text-sm">
          {order.shops.length > 0 && (
            <>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Subtotal</dt>
                <dd className="tabular-nums">{eur(order.total - delivery)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{delivery ? eur(delivery) : 'Free'}</dd>
              </div>
            </>
          )}
          {/* Already in the prices above: Total doesn't add it again */}
          {pricesIncludeVat && order.total > 0 && (
            <div className="flex justify-between gap-3 text-muted-foreground">
              <dt>VAT</dt>
              <dd className="tabular-nums">{eur(vatIn(order.total, country))}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <dt>{paid ? 'Total paid' : 'Total'}</dt>
            <dd className="title-md tabular-nums">{eur(order.total)}</dd>
          </div>
        </dl>
        {action}
      </div>
    </Panel>
  )
}

/**
 * How each shop sends its parcel, as one choice per shop (chosen already when the shop has one way), with what's
 * left for free delivery beside the shop's name.
 */
export function CheckoutShipping({ order, onChoose }: { order: PricedOrder; onChoose: (sourceId: string, methodId: string) => void }) {
  return (
    <div className="flex flex-col gap-4">
      {order.shops.map((s) => {
        const rules = shippingFor(s.sourceId)
        const hint = freeHint(s.toFree, s.method.id === rules.methods[0].id)
        const price = (j: number, p: number) => (j === 0 && s.toFree === 0 ? 'Free' : eur(p))
        return (
          <div key={s.sourceId} className="flex flex-col gap-1">
            <div className="flex items-baseline justify-between gap-3 text-xs text-muted-foreground">
              <span>{s.shop}</span>
              {hint && <span className="text-right">{hint}</span>}
            </div>
            {/* Always the same choice, even with one way: it reads alike for every shop */}
            <RadioGroup
              value={s.method.id}
              onValueChange={(v) => onChoose(s.sourceId, String(v))}
              aria-label={`Delivery from ${s.shop}`}
              className="gap-0"
            >
              {rules.methods.map((m, j) => (
                <label key={m.id} className="flex cursor-pointer items-center gap-3 py-1.5 text-sm">
                  <RadioGroupItem value={m.id} />
                  <span className="min-w-0 flex-1">
                    {m.label} <span className="text-muted-foreground">{m.days}</span>
                  </span>
                  <span className="tabular-nums">{price(j, m.price)}</span>
                </label>
              ))}
            </RadioGroup>
          </div>
        )
      })}
    </div>
  )
}

/** What kind of thing a group is, and how it reaches you: digital or delivered */
function Kind({ name, note }: { name: string; note?: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="text-sm font-medium">{name}</h3>
      {note && <p className="text-xs text-muted-foreground">{note}</p>}
    </div>
  )
}
