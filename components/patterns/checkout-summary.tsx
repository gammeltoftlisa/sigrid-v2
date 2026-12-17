'use client'

import Image from 'next/image'
import { IconExternalLink } from '@tabler/icons-react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { isConnected } from '@/lib/checkout'
import type { BagGroup } from '@/lib/fabric/bag'
import { approxEur, formatMeters, formatMoney } from '@/lib/fabric/pricing'
import { pricesIncludeVat } from '@/lib/legal'
import type { Garment } from '@/lib/types'

/** One line of the order: its picture, its name, one quiet detail, its price */
function OrderLine({ picture, name, detail, price }: { picture: React.ReactNode; name: string; detail?: string; price: string }) {
  return (
    <li className="flex items-center gap-3">
      {picture}
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="truncate text-sm">{name}</span>
        {detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
      <span className="shrink-0 text-sm tabular-nums">{price}</span>
    </li>
  )
}

const thumb = 'relative size-12 shrink-0 overflow-hidden rounded-(--thumb-radius) bg-muted'
const euros = (n: number) => formatMoney(n, 'EUR')

export type CheckoutPattern = { garment: Garment; price: number }

/**
 * Your order, on the left: the pattern first (Sigrid's own, paid here), then each shop's things under the shop's
 * name. A shop that doesn't take orders through Sigrid yet keeps its own button, to finish there.
 */
export function CheckoutOrder({ pattern, groups }: { pattern?: CheckoutPattern; groups: BagGroup[] }) {
  return (
    <Panel label="Your order">
      <div className="flex flex-col gap-4">
        {pattern && (
          <section aria-label="From Sigrid" className="flex flex-col gap-3">
            <h3 className="eyebrow text-muted-foreground">From Sigrid</h3>
            <ul className="flex flex-col gap-3">
              <OrderLine
                picture={<GarmentImage name={pattern.garment.name} photoSrc={pattern.garment.photo} sizes="48px" className={thumb} />}
                name={pattern.garment.name}
                detail="Pattern and step-by-step guide, yours to keep"
                price={pattern.price > 0 ? euros(pattern.price) : 'Free'}
              />
            </ul>
          </section>
        )}
        {groups.map((g, i) => (
          <section key={g.key} aria-label={g.sourceName} className={cn('flex flex-col gap-3', (pattern || i > 0) && 'divider-top pt-4')}>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="eyebrow text-muted-foreground">{g.sourceName}</h3>
              {!isConnected(g.sourceId) && <span className="text-xs text-muted-foreground">Paid at the shop</span>}
            </div>
            <ul className="flex flex-col gap-3">
              {g.items.map((b) => (
                <OrderLine
                  key={b.listing.id}
                  picture={<span className={thumb}>{b.listing.image && <Image src={b.listing.image} alt="" fill sizes="48px" className="object-cover" />}</span>}
                  name={b.listing.title}
                  detail={b.listing.unitMeters ? formatMeters(b.units * b.listing.unitMeters) : b.units > 1 ? `${b.units} of these` : undefined}
                  price={formatMoney(b.units * b.listing.unitPrice, b.listing.currency)}
                />
              ))}
            </ul>
            {!isConnected(g.sourceId) && (
              <Button variant="outline" size="sm" className="self-start" nativeButton={false} render={<a href={g.cartUrl ?? g.items[0].listing.url} target="_blank" rel="noopener" />}>
                Finish at {g.sourceName}
                <IconExternalLink data-icon="inline-end" />
              </Button>
            )}
          </section>
        ))}
      </div>
    </Panel>
  )
}

/**
 * The summary, on the right: what's paid here, line by line, then the total; under it, plainly, what each shop
 * takes itself until it's connected. Holds the one action when nothing is paid here (a free pattern).
 *
 *   Summary
 *   Toiletry Bag pattern            €8
 *   Stoffe & Stil, delivery incl.  €12      (once connected)
 *   ──────────────────────────────
 *   Paid here                       €8
 *   About €15 more at Stoffe & Stil, paid there.
 */
export function CheckoutSummary({ pattern, groups, action }: { pattern?: CheckoutPattern; groups: BagGroup[]; action?: React.ReactNode }) {
  const here = groups.filter((g) => isConnected(g.sourceId))
  const elsewhere = groups.filter((g) => !isConnected(g.sourceId))
  const total = (pattern?.price ?? 0) + here.reduce((n, g) => n + approxEur(g.total, g.currency), 0)
  const later = elsewhere.reduce((n, g) => n + approxEur(g.total, g.currency), 0)
  return (
    <Panel label="Summary">
      <div className="flex flex-col gap-4">
        <dl className="flex flex-col gap-2 text-sm">
          {pattern && (
            <div className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 truncate">{pattern.garment.name} pattern</dt>
              <dd className="tabular-nums">{pattern.price > 0 ? euros(pattern.price) : 'Free'}</dd>
            </div>
          )}
          {here.map((g) => (
            <div key={g.key} className="flex items-baseline justify-between gap-3">
              <dt className="min-w-0 truncate">{g.sourceName}</dt>
              <dd className="tabular-nums">{formatMoney(g.total, g.currency)}</dd>
            </div>
          ))}
        </dl>
        <div className="divider-top flex flex-col gap-1 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm">{elsewhere.length > 0 ? 'Paid here' : 'Total'}</span>
            <span className="title-md tabular-nums">{euros(total)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {total > 0 ? (pricesIncludeVat ? 'In euros, including VAT.' : 'In euros.') : 'Nothing to pay here.'}
            {elsewhere.length > 0 &&
              ` About ${formatMoney(later, 'EUR')} more at ${elsewhere.map((g) => g.sourceName).join(' and ')}, paid there.`}
          </p>
        </div>
        {action}
      </div>
    </Panel>
  )
}
