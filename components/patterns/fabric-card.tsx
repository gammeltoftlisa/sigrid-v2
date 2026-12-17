import Image from 'next/image'
import Link from 'next/link'
import { IconCheck, IconPlus, IconShirt } from '@tabler/icons-react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { StatusBadge } from '@/components/patterns/status-badge'
import { coversLength, formatMeters, formatMoney, pricePerMeter, unitsFor } from '@/lib/fabric/pricing'
import type { FabricCondition, FabricListing } from '@/lib/fabric/types'
import { PhotoLabel } from '@/components/patterns/photo-label'

/** The photo's sizes, shared with what fetches photos ahead (the wizard), so both ask for the same file */
export const CARD_PHOTO_SIZES = '(min-width: 1536px) 20vw, (min-width: 768px) 30vw, 50vw'

const conditionTag: Record<FabricCondition, string | null> = {
  new: null,
  deadstock: 'Deadstock',
  secondhand: 'Secondhand',
}

/** What matters most about a fabric when you browse: what it's made of and how wide it is */
export function fabricDetails(listing: FabricListing): string[] {
  return [listing.composition, listing.widthCm ? `${listing.widthCm} cm wide` : undefined].filter((d): d is string => !!d)
}

/**
 * A fabric (or notion) for sale, styled like a store tile: the photo on its own, then under it a container with
 * the name, only what matters most for this kind of thing (`details`, at most two short facts), and the one
 * price with a + beside it to add it to the bag.
 * The price is for the length your size needs, or per metre when browsing. The name links to the product's
 * page in Sigrid when there is one (`href`), else to the shop's own page.
 */
export function FabricCard({
  listing,
  meters,
  size,
  inBag,
  onToggleBag,
  eager,
  priceUnit,
  href,
  details = fabricDetails(listing),
  children,
  className,
}: {
  listing: FabricListing
  /** Metres needed for the chosen garment and size; leave out when browsing the store */
  meters?: number
  /** Short size name for the length check, e.g. "M" */
  size?: string
  inBag: boolean
  onToggleBag: () => void
  /** Load the photo right away: for the first row, which is usually the largest paint */
  eager?: boolean
  /** "per metre" and the like, for supplies the shop sells by length */
  priceUnit?: string
  /** The product's own page in Sigrid. Without it, the name opens the shop's page in a new tab. */
  href?: string
  /** The one or two facts that matter most for this kind of thing; fibre and width by default */
  details?: string[]
  /** A choice under the details, such as a zip's length */
  children?: React.ReactNode
  className?: string
}) {
  const tag = conditionTag[listing.condition]
  const perMeter = pricePerMeter(listing)
  const units = meters ? unitsFor(listing, meters) : 0
  const covers = meters ? coversLength(listing, meters) : null

  return (
    <Card data-variant="product" className={cn('group/tile relative gap-3 pt-0', className)}>
      {/* One white container: the photo inside it, the details under it */}
      <div data-fly-source={listing.id} className="product-image relative aspect-square overflow-hidden bg-muted">
        {listing.image ? (
          <Image
            src={listing.image}
            alt=""
            fill
            loading={eager ? 'eager' : 'lazy'}
            sizes={CARD_PHOTO_SIZES}
            className="object-cover hover-zoom"
          />
        ) : (
          <IconShirt className="absolute inset-0 m-auto size-8 text-muted-foreground" aria-hidden />
        )}
        {tag && <PhotoLabel className="absolute top-3 left-3">{tag}</PhotoLabel>}
      </div>

      <div className="product-info flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          <CardTitle className="line-clamp-2">
            {href ? (
              <Link href={href} className="outline-none after:absolute after:inset-0">
                {listing.title}
              </Link>
            ) : (
              <a href={listing.url} target="_blank" rel="noopener" className="outline-none after:absolute after:inset-0">
                {listing.title}
                <span className="sr-only"> (opens {listing.sourceName} in a new tab)</span>
              </a>
            )}
          </CardTitle>
          {details.length > 0 && <p className="truncate text-xs text-muted-foreground">{details.join(' · ')}</p>}
        </div>
        {meters && covers === false && <StatusBadge status="warning" className="self-start">Too short for {size}</StatusBadge>}
        {children}

        {/* The price, and + at the far right */}
        <div className="mt-auto flex w-full items-center gap-2">
          <p className="min-w-0 flex-1 text-sm tabular-nums">
            {listing.kind === 'notion' ? (
              <>
                {formatMoney(listing.unitPrice, listing.currency)}
                {priceUnit && <span className="whitespace-nowrap text-muted-foreground"> {priceUnit}</span>}
              </>
            ) : perMeter !== null && meters ? (
              <>
                {formatMoney(units * listing.unitPrice, listing.currency)}
                <span className="whitespace-nowrap text-muted-foreground"> for {formatMeters(units * listing.unitMeters!)}</span>
              </>
            ) : perMeter !== null ? (
              <>
                {formatMoney(perMeter, listing.currency)}
                <span className="whitespace-nowrap text-muted-foreground"> / m</span>
              </>
            ) : (
              <>
                {formatMoney(listing.unitPrice, listing.currency)}
                <span className="whitespace-nowrap text-muted-foreground">{listing.pieceMeters ? ` for ${formatMeters(listing.pieceMeters)}` : ''}</span>
              </>
            )}
          </p>
          <Button
            variant="outline"
            size="icon"
            aria-pressed={inBag}
            aria-label={inBag ? `Remove ${listing.title} from your bag` : `Add ${listing.title} to your bag`}
            onClick={onToggleBag}
            className="relative z-10 ml-auto shrink-0"
          >
            {inBag ? <IconCheck aria-hidden /> : <IconPlus aria-hidden />}
          </Button>
        </div>
      </div>
    </Card>
  )
}
