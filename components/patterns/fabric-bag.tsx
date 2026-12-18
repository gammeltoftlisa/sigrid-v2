'use client'

import Image from 'next/image'
import Link from 'next/link'
import { IconMinus, IconPhotoOff, IconPlus, IconShoppingBag, IconX } from '@tabler/icons-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { ScrollArea } from '@/components/ui/scroll-area'
import { PanelSheet } from '@/components/patterns/panel-sheet'
import { catalogGarments } from '@/lib/data'
import { groupBag, removeFromBag, restoreToBag, setUnits, type BagGroup, type BagItem } from '@/lib/fabric/bag'
import { formatMeters, formatMoney, unitLabel } from '@/lib/fabric/pricing'
import { productHref } from '@/lib/shop/href'
import { checkoutHref } from '@/lib/checkout'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { OpenOrderBody } from '@/components/patterns/open-order'
import { getGarmentById } from '@/lib/data'
import { removePatternFromBag, restorePatternToBag, usePatternBag } from '@/lib/pattern-bag'
import { useOpenOrder } from '@/lib/open-order'
import { loadShoppingList, unsettled } from '@/lib/shopping-list'
import { useState } from 'react'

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

/** One thing in the bag: its photo and name lead to its page, then how much and what it costs */
function BagLine({ item, index, onOpenProduct }: { item: BagItem; index: number; onOpenProduct: () => void }) {
  const { listing, units, garmentId } = item
  const name = nameOf(listing)
  // Things from the store have their own page in Sigrid; anything else opens at the seller
  const inApp = !garmentId ? productHref(listing) : null
  const forPattern = garmentId ? garmentName(garmentId) : undefined
  const unitPrice = listing.unitMeters
    ? `${formatMoney(listing.unitPrice, listing.currency)} per ${unitLabel(listing.unitMeters)}`
    : listing.kind === 'notion'
      ? `${formatMoney(listing.unitPrice, listing.currency)} each`
      : `One piece${listing.pieceMeters ? `, ${formatMeters(listing.pieceMeters)}` : ''}`
  const adjustable = !!listing.unitMeters || listing.kind === 'notion'

  const remove = () => {
    removeFromBag(listing.id)
    toast(`Removed ${name} from your bag.`, { action: { label: 'Undo', onClick: () => restoreToBag(item, index) } })
  }

  const go = (children: React.ReactNode, className: string, decorative?: boolean) =>
    inApp ? (
      <Link href={inApp} onClick={onOpenProduct} className={className} {...(decorative && { tabIndex: -1, 'aria-hidden': true })}>
        {children}
      </Link>
    ) : (
      <a href={listing.url} target="_blank" rel="noopener" className={className} {...(decorative && { tabIndex: -1, 'aria-hidden': true })}>
        {children}
        {!decorative && <span className="sr-only"> (opens {listing.sourceName} in a new tab)</span>}
      </a>
    )

  return (
    <li className="flex gap-3 py-3">
      {go(
        listing.image ? (
          <Image src={listing.image} alt="" fill sizes="64px" className="object-cover hover-zoom" />
        ) : (
          <IconPhotoOff className="absolute inset-0 m-auto size-5 text-muted-foreground" stroke={1.5} />
        ),
        'relative aspect-product w-16 shrink-0 self-start overflow-hidden rounded-(--control-radius) bg-muted',
        true,
      )}

      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            {go(name, 'line-clamp-2 text-sm font-medium underline-offset-4 hover:underline')}
            <p className="text-xs text-muted-foreground tabular-nums">{[listing.variant, unitPrice].filter(Boolean).join(' · ')}</p>
            {forPattern && <p className="text-xs text-muted-foreground">For {forPattern}</p>}
          </div>
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${name}`} onClick={remove}>
            <IconX />
          </Button>
        </div>

        <div className="flex items-center justify-between gap-3">
          {adjustable ? (
            <div className="flex items-center gap-1" role="group" aria-label={listing.unitMeters ? `Length of ${name}` : `How many ${name}`}>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={listing.unitMeters ? `Shorter, by ${unitLabel(listing.unitMeters)}` : 'One fewer'}
                disabled={units <= 1}
                onClick={() => setUnits(listing.id, units - 1)}
              >
                <IconMinus />
              </Button>
              <span className="min-w-14 text-center text-sm tabular-nums" aria-live="polite">
                {listing.unitMeters ? formatMeters(units * listing.unitMeters) : units}
              </span>
              <Button
                variant="outline"
                size="icon-sm"
                aria-label={listing.unitMeters ? `Longer, by ${unitLabel(listing.unitMeters)}` : 'One more'}
                onClick={() => setUnits(listing.id, units + 1)}
              >
                <IconPlus />
              </Button>
            </div>
          ) : (
            <span />
          )}
          <span className="text-sm tabular-nums">{formatMoney(units * listing.unitPrice, listing.currency)}</span>
        </div>
      </div>
    </li>
  )
}

/** A pattern in the bag: its photo and name lead to its page, then the price; removed with Undo like the rest */
function PatternLine({ garmentId, index, onOpen }: { garmentId: string; index: number; onOpen: () => void }) {
  const garment = getGarmentById(garmentId)
  if (!garment) return null
  const remove = () => {
    removePatternFromBag(garmentId)
    toast(`Removed ${garment.name} from your bag.`, { action: { label: 'Undo', onClick: () => restorePatternToBag(garmentId, index) } })
  }
  return (
    <li className="flex gap-3 py-3">
      <Link
        href={`/garment/${garmentId}`}
        onClick={onOpen}
        tabIndex={-1}
        aria-hidden
        className="relative aspect-product w-16 shrink-0 self-start overflow-hidden rounded-(--control-radius)"
      >
        <GarmentImage name={garment.name} photoSrc={garment.photo} sizes="64px" className="absolute inset-0" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start gap-2">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link href={`/garment/${garmentId}`} onClick={onOpen} className="line-clamp-2 text-sm font-medium underline-offset-4 hover:underline">
              {garment.name}
            </Link>
            <p className="text-xs text-muted-foreground">Pattern and guide, every size</p>
          </div>
          <Button variant="ghost" size="icon-sm" aria-label={`Remove ${garment.name}`} onClick={remove}>
            <IconX />
          </Button>
        </div>
        <span className="self-end text-sm tabular-nums">{formatMoney(garment.price, 'EUR')}</span>
      </div>
    </li>
  )
}

/** One shop's part of the bag */
function ShopGroup({ group, positions, onOpenProduct }: { group: BagGroup; positions: Map<string, number>; onOpenProduct: () => void }) {
  const count = group.items.length
  return (
    <section aria-label={group.sourceName} className="glass-panel flex flex-col rounded-(--radius) border">
      <header className="container-head flex items-baseline justify-between gap-3">
        <h3 className="eyebrow text-muted-foreground">{group.sourceName}</h3>
        <span className="text-xs text-muted-foreground tabular-nums">
          {count} {count === 1 ? 'thing' : 'things'}
        </span>
      </header>

      <ul className="container-x flex flex-col divide-rounded">
        {group.items.map((item) => (
          <BagLine key={item.listing.id} item={item} index={positions.get(item.listing.id) ?? 0} onOpenProduct={onOpenProduct} />
        ))}
      </ul>

      <footer className="container-foot flex flex-col gap-2 divider-top">
        <div className="flex items-baseline justify-between gap-3 text-sm">
          <span>Subtotal</span>
          <span className="font-medium tabular-nums">{formatMoney(group.total, group.currency)}</span>
        </div>
      </footer>
    </section>
  )
}

/**
 * The bag in a side sheet, grouped by shop. Every shop has its own checkout:
 * Sigrid fills the shop's cart and sends the user there, so card details never pass through Sigrid.
 * Each line shows its photo, and leads to its page in the store.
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
  const [tried, setTried] = useState(false)

  // Totals can only be added up within one currency
  const totals = new Map<string, number>()
  for (const id of patternIds) totals.set('EUR', (totals.get('EUR') ?? 0) + (getGarmentById(id)?.price ?? 0))
  for (const g of groups) totals.set(g.currency, (totals.get(g.currency) ?? 0) + g.total)
  const total = [...totals].map(([currency, sum]) => formatMoney(sum, currency)).join(' + ')

  const summary =
    count > 0 ? (
      <div className="flex w-full flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm">
            {count} {count === 1 ? 'thing' : 'things'}
          </span>
          <span className="title-sm tabular-nums">{total}</span>
        </div>
        {/* Every purchase goes through the one checkout */}
        {waiting ? (
          // Locked until every thing in the order is chosen or skipped; pressing it says why, and Continue is above
          <>
            <Button size="lg" className="mt-2 w-full opacity-50" aria-disabled onClick={() => setTried(true)}>
              Go to checkout
            </Button>
            {tried && (
              <p role="alert" className="text-center text-xs text-destructive">
                Choose or skip {waiting === 1 ? 'the last thing' : `the ${waiting} things left`} in your order first.
              </p>
            )}
          </>
        ) : (
          <Button size="lg" className="mt-2 w-full" nativeButton={false} render={<Link href={checkoutHref()} onClick={close} />}>
            Go to checkout
          </Button>
        )}
      </div>
    ) : undefined

  return (
    <PanelSheet
      open={open}
      onOpenChange={onOpenChange}
      title="Your bag"
      description="Patterns and everything from the shop wait here until you pay for them together."
      footer={summary}
    >
      {/* The order being put together for a pattern: always found again here, wherever you left it */}
      {order && (
        <div className="container-x pb-3">
          <section aria-label="Your order in progress" className="flex flex-col gap-3 rounded-(--card-radius) bg-(--soft-fill) p-3">
            <h3 className="text-sm font-medium">Your order in progress</h3>
            <OpenOrderBody onGo={close} stacked />
          </section>
        </div>
      )}
      {count === 0 ? (
        <Empty className="flex-1">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <IconShoppingBag />
            </EmptyMedia>
            <EmptyTitle>Nothing here yet</EmptyTitle>
            <EmptyDescription>Add a pattern from Patterns, or fabric and thread from Supplies, and it waits here.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" nativeButton={false} render={<Link href="/fabric" onClick={close} />}>
              Go to the shop
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <ScrollArea className="min-h-0 flex-1">
          <div className="container-body flex flex-col gap-3">
            {patternIds.length > 0 && (
              <section aria-label="Patterns" className="glass-panel flex flex-col rounded-(--radius) border">
                <header className="container-head flex items-baseline justify-between gap-3">
                  <h3 className="eyebrow text-muted-foreground">Patterns</h3>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {patternIds.length} {patternIds.length === 1 ? 'pattern' : 'patterns'}
                  </span>
                </header>
                <ul className="container-x flex flex-col divide-rounded">
                  {patternIds.map((id, n) => (
                    <PatternLine key={id} garmentId={id} index={n} onOpen={close} />
                  ))}
                </ul>
              </section>
            )}
            {groups.map((g) => (
              <ShopGroup key={g.key} group={g} positions={positions} onOpenProduct={close} />
            ))}
          </div>
        </ScrollArea>
      )}
    </PanelSheet>
  )
}
