'use client'

import Image from 'next/image'
import { IconExternalLink } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { isConnected } from '@/lib/checkout'
import type { BagGroup } from '@/lib/fabric/bag'
import { formatMeters, formatMoney } from '@/lib/fabric/pricing'
import { pricesIncludeVat } from '@/lib/legal'
import type { Garment } from '@/lib/types'

/** One line of the order: its picture, its name, one quiet detail, its price */
function OrderLine({ picture, name, detail, price }: { picture: React.ReactNode; name: string; detail?: string; price: string }) {
  return (
    <li className="flex items-center gap-3">
      {picture}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-sm">{name}</span>
        {detail && <span className="truncate text-xs text-muted-foreground">{detail}</span>}
      </span>
      <span className="shrink-0 text-sm tabular-nums">{price}</span>
    </li>
  )
}

const thumb = 'relative size-12 shrink-0 overflow-hidden rounded-(--thumb-radius) bg-muted'

/**
 * Your order, beside the payment: the pattern, then each shop's things under its name, then what's paid here.
 * A shop that doesn't take orders through Sigrid yet keeps its own button, to finish there.
 *
 *   Your order
 *   [photo] Toiletry Bag · Pattern and guide            €8
 *   STOFFE & STIL
 *   [photo] Washed linen · 0.5 m                      €12
 *   Finish at Stoffe & Stil ↗                          (until it's connected)
 *   ──────────────────────────────────────────────
 *   Total                                              €8
 */
export function CheckoutSummary({ pattern, groups }: { pattern?: { garment: Garment; price: number }; groups: BagGroup[] }) {
  const here = (pattern?.price ?? 0) + groups.filter((g) => isConnected(g.sourceId) && g.currency === 'EUR').reduce((n, g) => n + g.total, 0)
  const elsewhere = groups.filter((g) => !isConnected(g.sourceId))
  return (
    <Panel label="Your order">
      <div className="flex flex-col gap-4">
        {pattern && (
          <ul className="flex flex-col gap-3">
            <OrderLine
              picture={<GarmentImage name={pattern.garment.name} photoSrc={pattern.garment.photo} sizes="48px" className={thumb} />}
              name={pattern.garment.name}
              detail="Pattern and step-by-step guide"
              price={pattern.price > 0 ? `€${pattern.price}` : 'Free'}
            />
          </ul>
        )}

        {groups.map((g) => (
          <section key={g.key} aria-label={g.sourceName} className="flex flex-col gap-3">
            <h3 className="eyebrow text-muted-foreground">{g.sourceName}</h3>
            <ul className="flex flex-col gap-3">
              {g.items.map((b) => (
                <OrderLine
                  key={b.listing.id}
                  picture={<span className={thumb}>{b.listing.image && <Image src={b.listing.image} alt="" fill sizes="48px" className="object-cover" />}</span>}
                  name={b.listing.title}
                  detail={b.listing.unitMeters ? formatMeters(b.units * b.listing.unitMeters) : b.units > 1 ? `${b.units} ×` : undefined}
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

        <div className="divider-top flex flex-col gap-1 pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm">{elsewhere.length > 0 ? 'Paid here' : 'Total'}</span>
            <span className="title-md tabular-nums">€{here.toFixed(here % 1 ? 2 : 0)}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {pricesIncludeVat ? 'In euros, including VAT.' : 'In euros.'}
            {elsewhere.length > 0 && ` ${elsewhere.map((g) => g.sourceName).join(' and ')} ${elsewhere.length === 1 ? 'doesn’t' : 'don’t'} take orders through Sigrid yet, so you finish there.`}
          </p>
        </div>
      </div>
    </Panel>
  )
}
