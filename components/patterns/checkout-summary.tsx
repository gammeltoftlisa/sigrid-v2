'use client'

import Image from 'next/image'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { shippingFor, vatIn, type PricedOrder } from '@/lib/checkout'
import { formatMoney } from '@/lib/fabric/pricing'
import { pricesIncludeVat } from '@/lib/legal'
import type { Garment } from '@/lib/types'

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
 * under its name, and three lines at the end. How each shop sends, and what's left for free delivery, is chosen on
 * the right. Everything is paid here, in one payment.
 *
 *   Your order
 *   [img] Toiletry Bag pattern       €8.00
 *   Lamazi Fabrics
 *   [img] Washed linen, 0.5 m       €14.50
 *   ─────────────────────────────────────
 *   Items                           €31.50
 *   Delivery                         €8.00
 *   Total                           €39.50
 */
export function CheckoutSummary({
  order,
  garment,
  country = 'SE',
  action,
}: {
  order: PricedOrder
  garment?: Garment
  /** Where it's delivered, for the VAT rate */
  country?: string
  action?: React.ReactNode
}) {
  const delivery = order.shops.reduce((n, s) => n + s.shipping, 0)
  return (
    <Panel label="Your order">
      <div className="flex flex-col gap-4">
        {order.pattern && garment && (
          <ul className="flex flex-col gap-3">
            <OrderLine
              picture={<GarmentImage name={garment.name} photoSrc={garment.photo} sizes="48px" className={thumb} />}
              name={`${garment.name} pattern`}
              detail="Pattern and guide"
              price={order.pattern.price > 0 ? eur(order.pattern.price) : 'Free'}
            />
          </ul>
        )}
        {order.shops.map((s, i) => (
          <section key={s.sourceId} aria-label={s.shop} className={cn('flex flex-col gap-3', (order.pattern || i > 0) && 'divider-top pt-4')}>
            <h3 className="text-xs text-muted-foreground">{s.shop}</h3>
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
        <dl className="divider-top flex flex-col gap-2 pt-4 text-sm">
          {order.shops.length > 0 && (
            <>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Items</dt>
                <dd className="tabular-nums">{eur(order.total - delivery)}</dd>
              </div>
              <div className="flex justify-between gap-3 text-muted-foreground">
                <dt>Delivery</dt>
                <dd className="tabular-nums">{delivery ? eur(delivery) : 'Free'}</dd>
              </div>
            </>
          )}
          <div className="flex items-baseline justify-between gap-3">
            <dt>Total</dt>
            <dd className="title-md tabular-nums">{eur(order.total)}</dd>
          </div>
          {pricesIncludeVat && order.total > 0 && (
            <div className="flex justify-between gap-3 text-xs text-muted-foreground">
              <dt>Including VAT</dt>
              <dd className="tabular-nums">{eur(vatIn(order.total, country))}</dd>
            </div>
          )}
        </dl>
        {action}
      </div>
    </Panel>
  )
}

/**
 * How each shop sends its parcel. A shop with one way of sending says it in one line; a choice only shows where
 * there is one. What's left for free delivery is said once, in the order.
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
            {rules.methods.length === 1 ? (
              <div className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
                <span className="min-w-0">
                  {s.method.label} <span className="text-muted-foreground">{s.method.days}</span>
                </span>
                <span className="tabular-nums">{price(0, s.method.price)}</span>
              </div>
            ) : (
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
            )}
          </div>
        )
      })}
    </div>
  )
}
