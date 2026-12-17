'use client'

import Image from 'next/image'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { shippingFor, type PricedOrder } from '@/lib/checkout'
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
 * Your order, on the left and staying in view: the pattern (Sigrid's own), then each shop's things with that
 * shop's delivery under them, then one total. Everything is paid here, in one payment; the shops are only who sends.
 *
 *   Your order
 *   [img] Toiletry Bag pattern          €8.00
 *   STOFFE & STIL
 *   [img] Washed linen, 0.5 m          €12.00
 *         Delivery, standard            €4.90
 *         Add €28.00 for free delivery
 *   ────────────────────────────────────────
 *   Total                              €24.90
 *   [waiver] [ Pay €24.90 ]
 */
export function CheckoutSummary({ order, garment, action }: { order: PricedOrder; garment?: Garment; action?: React.ReactNode }) {
  return (
    <Panel label="Your order">
      <div className="flex flex-col gap-4">
        {order.pattern && garment && (
          <ul className="flex flex-col gap-3">
            <OrderLine
              picture={<GarmentImage name={garment.name} photoSrc={garment.photo} sizes="48px" className={thumb} />}
              name={`${garment.name} pattern`}
              detail="Pattern and guide, yours to keep"
              price={order.pattern.price > 0 ? eur(order.pattern.price) : 'Free'}
            />
          </ul>
        )}
        {order.shops.map((s, i) => {
          const hint = freeHint(s.toFree, s.method.id === shippingFor(s.sourceId).methods[0].id)
          return (
            <section key={s.sourceId} aria-label={s.shop} className={cn('flex flex-col gap-3', (order.pattern || i > 0) && 'divider-top pt-4')}>
              <h3 className="eyebrow text-muted-foreground">{s.shop}</h3>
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
              <div className="flex flex-col gap-1 text-sm">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-muted-foreground">Delivery, {s.method.label.toLowerCase()}</span>
                  <span className="tabular-nums">{s.shipping ? eur(s.shipping) : 'Free'}</span>
                </div>
                {hint && <span className="text-xs text-muted-foreground">{hint}</span>}
              </div>
            </section>
          )
        })}
        <div className="divider-top flex flex-col gap-1 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm">Total</span>
            <span className="title-md tabular-nums">{eur(order.total)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {order.total > 0 ? `Paid here in one payment, in euros${pricesIncludeVat ? ', including VAT' : ''}.` : 'Nothing to pay.'}
            {order.shops.length > 1 && ' Each shop sends its own parcel.'}
          </p>
        </div>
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
  const many = order.shops.length > 1
  return (
    <div className="flex flex-col gap-3">
      {order.shops.map((s) => {
        const rules = shippingFor(s.sourceId)
        const price = (j: number, p: number) => (j === 0 && s.toFree === 0 ? 'Free' : eur(p))
        if (rules.methods.length === 1)
          return (
            <div key={s.sourceId} className="flex flex-col gap-2">
              {many && <span className="text-xs text-muted-foreground">{s.shop}</span>}
              <div className="flex items-baseline justify-between gap-3 py-1.5 text-sm">
                <span className="min-w-0">
                  {s.method.label} <span className="text-muted-foreground">{s.method.days}</span>
                </span>
                <span className="tabular-nums">{price(0, s.method.price)}</span>
              </div>
            </div>
          )
        return (
          <div key={s.sourceId} className="flex flex-col gap-2">
            {many && <span className="text-xs text-muted-foreground">{s.shop}</span>}
            <RadioGroup
              value={s.method.id}
              onValueChange={(v) => onChoose(s.sourceId, String(v))}
              aria-label={`Delivery from ${s.shop}`}
              className="gap-1"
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
