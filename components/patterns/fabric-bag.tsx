'use client'

import Image from 'next/image'
import Link from 'next/link'
import { IconPhotoOff, IconShoppingBag } from '@tabler/icons-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ScrollArea } from '@/components/ui/scroll-area'
import { QuantityStepper } from '@/components/patterns/quantity-stepper'
import { PanelSheet } from '@/components/patterns/panel-sheet'
import { catalogGarments } from '@/lib/data'
import { groupBag, removeFromBag, restoreToBag, setUnits, type BagItem } from '@/lib/fabric/bag'
import { formatMeters, formatMoney, unitLabel } from '@/lib/fabric/pricing'
import { productHref } from '@/lib/shop/href'
import { checkoutHref } from '@/lib/checkout'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { OpenOrderBody } from '@/components/patterns/open-order'
import { getGarmentById } from '@/lib/data'
import { removePatternFromBag, restorePatternToBag, usePatternBag } from '@/lib/pattern-bag'
import { useOpenOrder } from '@/lib/open-order'
import { loadShoppingList, unsettled } from '@/lib/shopping-list'

/** Top-bar button that opens the bag; shows how many things are in it. */
export function FabricBagButton({ count, onClick }: { count: number; onClick: () => void }) {
  return (
    <Button variant="outline" onClick={onClick} aria-label={`Bag, ${count} ${count === 1 ? 'thing' : 'things'}`}>
      <IconShoppingBag data-icon="inline-start" />
      <span className="max-sm:sr-only">Bag</span>
      <span className="tabular-nums">{count}</span>
    </Button>
  )
}

const garmentName = (id: string) => catalogGarments.find((g) => g.id === id)?.name

/** Older bags saved the colour in the name: "Washed linen – Rust" */
const nameOf = ({ title, variant }: BagItem['listing']) => (variant && title.endsWith(` – ${variant}`) ? title.slice(0, -variant.length - 3) : title)

/** A link to the page you're on doesn't navigate, so only then does the bag close itself; otherwise it stays until the next page is there */
const samePage = (href: string) => href.split('?')[0] === window.location.pathname

const thumb = 'relative aspect-product w-16 shrink-0 overflow-hidden rounded-(--card-radius) bg-muted'

/**
 * One line of the bag, the same for a pattern and a thing from the shop:
 *
 *   [photo]  Name                        €18.00
 *            Rust · €12 per 0.5 m
 *            ( −  1.5 m  + )             Remove
 */
function Line({
  href,
  external,
  image,
  name,
  detail,
  price,
  stepper,
  onOpen,
  onRemove,
}: {
  href: string
  /** Opens at the seller, in a new tab */ external?: string
  image: React.ReactNode
  name: string
  detail: string
  price: string
  stepper?: React.ReactNode
  onOpen: () => void
  onRemove: () => void
}) {
  const link = (children: React.ReactNode, className: string, decorative?: boolean) => {
    const hide = decorative ? { tabIndex: -1, 'aria-hidden': true as const } : {}
    return external ? (
      <a href={href} target="_blank" rel="noopener" className={className} {...hide}>
        {children}
        {!decorative && <span className="sr-only"> (opens {external} in a new tab)</span>}
      </a>
    ) : (
      <Link href={href} onClick={() => samePage(href) && onOpen()} className={className} {...hide}>
        {children}
      </Link>
    )
  }
  return (
    <li className="flex gap-3 py-4 first:pt-0 last:pb-0">
      {link(image, thumb, true)}
      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 flex-col gap-1">
            {link(name, 'line-clamp-2 text-sm font-medium underline-offset-4 hover:underline')}
            <p className="text-xs text-muted-foreground tabular-nums">{detail}</p>
          </div>
          <span className="text-sm font-medium tabular-nums">{price}</span>
        </div>
        <div className="flex items-center justify-between gap-3">
          {stepper ?? <span />}
          <Button variant="ghost" size="sm" className="-mr-3" aria-label={`Remove ${name}`} onClick={onRemove}>
            Remove
          </Button>
        </div>
      </div>
    </li>
  )
}

/** A thing from the shop: what it is, how much, and Undo after removing it */
function BagLine({ item, index, onOpen }: { item: BagItem; index: number; onOpen: () => void }) {
  const { listing, units, garmentId } = item
  const name = nameOf(listing)
  const forPattern = garmentId ? garmentName(garmentId) : undefined
  const each = listing.unitMeters
    ? `${formatMoney(listing.unitPrice, listing.currency)} per ${unitLabel(listing.unitMeters)}`
    : listing.kind === 'notion'
      ? `${formatMoney(listing.unitPrice, listing.currency)} each`
      : `One piece${listing.pieceMeters ? `, ${formatMeters(listing.pieceMeters)}` : ''}`
  const adjustable = !!listing.unitMeters || listing.kind === 'notion'
  // Things from the store have their own page in Sigrid; anything else opens at the seller
  const inApp = !garmentId ? productHref(listing) : null

  return (
    <Line
      href={inApp ?? listing.url}
      external={inApp ? undefined : listing.sourceName}
      onOpen={onOpen}
      image={
        listing.image ? (
          <Image src={listing.image} alt="" fill sizes="64px" className="object-cover" />
        ) : (
          <IconPhotoOff className="absolute inset-0 m-auto size-5 text-muted-foreground" stroke={1.5} aria-hidden />
        )
      }
      name={name}
      detail={[listing.variant, each, forPattern && `for ${forPattern}`].filter(Boolean).join(' · ')}
      price={formatMoney(units * listing.unitPrice, listing.currency)}
      stepper={
        adjustable && (
          <QuantityStepper
            value={listing.unitMeters ? formatMeters(units * listing.unitMeters) : String(units)}
            label={listing.unitMeters ? `Length of ${name}` : `How many ${name}`}
            lessLabel={listing.unitMeters ? `Shorter, by ${unitLabel(listing.unitMeters)}` : 'One fewer'}
            moreLabel={listing.unitMeters ? `Longer, by ${unitLabel(listing.unitMeters)}` : 'One more'}
            canLess={units > 1}
            onLess={() => setUnits(listing.id, units - 1)}
            onMore={() => setUnits(listing.id, units + 1)}
          />
        )
      }
      onRemove={() => {
        removeFromBag(listing.id)
        toast(`Removed ${name} from your bag.`, { action: { label: 'Undo', onClick: () => restoreToBag(item, index) } })
      }}
    />
  )
}

/** A pattern: bought once, every size in it */
function PatternLine({ garmentId, index, onOpen }: { garmentId: string; index: number; onOpen: () => void }) {
  const garment = getGarmentById(garmentId)
  if (!garment) return null
  return (
    <Line
      href={`/garment/${garmentId}`}
      onOpen={onOpen}
      image={<GarmentImage name={garment.name} photoSrc={garment.photo} sizes="64px" className="absolute inset-0" />}
      name={garment.name}
      detail="Pattern and guide, every size"
      price={formatMoney(garment.price, 'EUR')}
      onRemove={() => {
        removePatternFromBag(garmentId)
        toast(`Removed ${garment.name} from your bag.`, { action: { label: 'Undo', onClick: () => restorePatternToBag(garmentId, index) } })
      }}
    />
  )
}

/** A part of the bag under a quiet name: Patterns, or the shop that sends it */
function BagSection({ name, children }: { name: string; children: React.ReactNode }) {
  return (
    <section aria-label={name} className="flex flex-col gap-3">
      <h3 className="text-xs font-medium text-muted-foreground">{name}</h3>
      <ul className="flex flex-col divide-rounded">{children}</ul>
    </section>
  )
}

/**
 * The one bag, in a side sheet: patterns first, then each shop's things under its name, one line each.
 * At the bottom only the total and Go to checkout: everything is paid together.
 */
export function FabricBagSheet({ items, open, onOpenChange }: { items: BagItem[]; open: boolean; onOpenChange: (open: boolean) => void }) {
  const groups = groupBag(items)
  const positions = new Map(items.map((i, n) => [i.listing.id, n]))
  const close = () => onOpenChange(false)
  const patternIds = usePatternBag().filter((id) => getGarmentById(id))
  const { order } = useOpenOrder()
  const count = items.length + patternIds.length
  // An order being put together: checkout waits until each of its things is chosen or skipped
  // From another device the list isn't here yet: then nothing in it counts as done
  const list = order ? loadShoppingList(order.garmentId) : null
  const waiting = order ? (list ? unsettled(list).length : order.items.length) : 0

  // One section per shop by name, even when its things came in through different feeds
  const shops = [...Map.groupBy(groups.flatMap((g) => g.items), (i) => i.listing.sourceName)].map(([name, items]) => ({ name, items }))

  // Totals can only be added up within one currency
  const totals = new Map<string, number>()
  for (const id of patternIds) totals.set('EUR', (totals.get('EUR') ?? 0) + (getGarmentById(id)?.price ?? 0))
  for (const g of groups) totals.set(g.currency, (totals.get(g.currency) ?? 0) + g.total)
  const total = [...totals].map(([currency, sum]) => formatMoney(sum, currency)).join(' + ')

  const summary =
    count > 0 ? (
      <div className="flex w-full flex-col gap-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm">Total</span>
          <span className="title-sm tabular-nums">{total}</span>
        </div>
        {/* Never hidden: while an order is open it waits, and says why */}
        {waiting > 0 ? (
          <Button size="lg" className="w-full" disabled>
            Go to checkout
          </Button>
        ) : (
          <Button size="lg" className="w-full" nativeButton={false} render={<Link href={checkoutHref()} />}>
            Go to checkout
          </Button>
        )}
        {waiting > 0 && (
          <p className="text-center text-xs text-muted-foreground">
            Choose or skip {waiting === 1 ? 'the last thing' : `the ${waiting} things left`} in your order first.
          </p>
        )}
      </div>
    ) : undefined

  return (
    <PanelSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Your bag"
      description={count > 0 ? `${count} ${count === 1 ? 'thing' : 'things'}, paid together at one checkout.` : undefined}
      footer={summary}
    >
      {count === 0 && !order ? (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconShoppingBag />
            </EmptyMedia>
            <EmptyTitle>Your bag is empty</EmptyTitle>
            <EmptyDescription>Patterns and supplies you add wait here, to pay for together.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" nativeButton={false} render={<Link href="/explore" />}>
              Browse patterns
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="container-body flex flex-col gap-6">
            {/* The order being put together for a pattern: always found again here, wherever you left it */}
            {order && (
              <section aria-label="Your order in progress" className="flex flex-col gap-3 rounded-(--card-radius) bg-(--soft-fill) p-3">
                <h3 className="text-sm font-medium">Your order in progress</h3>
                <OpenOrderBody onGo={() => samePage(`/garment/${order.garmentId}/get`) && close()} stacked />
              </section>
            )}
            {patternIds.length > 0 && (
              <BagSection name={patternIds.length === 1 ? 'Pattern' : 'Patterns'}>
                {patternIds.map((id, n) => (
                  <PatternLine key={id} garmentId={id} index={n} onOpen={close} />
                ))}
              </BagSection>
            )}
            {shops.map((g) => (
              <BagSection key={g.name} name={`From ${g.name}`}>
                {g.items.map((item) => (
                  <BagLine key={item.listing.id} item={item} index={positions.get(item.listing.id) ?? 0} onOpen={close} />
                ))}
              </BagSection>
            ))}
          </div>
        </ScrollArea>
      )}
    </PanelSheet>
  )
}
