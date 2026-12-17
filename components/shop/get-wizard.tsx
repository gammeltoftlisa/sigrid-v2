'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconChevronLeft, IconChevronRight, IconLock, IconZoomQuestion } from '@tabler/icons-react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { ChipGroup } from '@/components/patterns/chip-group'
import { DetailList } from '@/components/patterns/detail-list'
import { FabricCard } from '@/components/patterns/fabric-card'
import { PageContainer } from '@/components/patterns/page-header'
import { Panel, PanelRow } from '@/components/patterns/panel'
import { ProductGrid } from '@/components/patterns/product-grid'
import { StatusMessage } from '@/components/patterns/status-message'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { getCatalogItem } from '@/lib/data'
import { addToBag, removeFromBag, useBag, type BagItem } from '@/lib/fabric/bag'
import { getFabricNeed, metersFor } from '@/lib/fabric/needs'
import { setInKit } from '@/lib/kit'
import { approxEur, formatMeters, formatMoney, unitsFor } from '@/lib/fabric/pricing'
import { amountFor, findSupply } from '@/lib/fabric/supplies'
import type { FabricListing, FabricSearchResponse } from '@/lib/fabric/types'
import { paymentsEnabled } from '@/lib/payments'
import { productHref } from '@/lib/shop/href'
import { REVIEW, getStepHref, loadShoppingList, saveShoppingList, stepAfter, stepBefore, type ShoppingList } from '@/lib/shopping-list'
import { sizeLabel } from '@/lib/sizes'
import type { Garment } from '@/lib/types'

/*
 * Getting what a pattern takes, one thing at a time (/garment/[id]/get?step=…).
 *
 *   ┌ ‹  For Toiletry Bag · 1 of 3        Skip  [ Next ] ┐   the bar: where you are, and both ways on
 *   │    Fabric · 0.3 m                                   │
 *   │    ━━━━━━━━━ ───────── ─────────                     │   one segment per thing
 *   └─────────────────────────────────────────────────────┘
 *   ( All ) ( Quilting cotton ) ( Linen )                     fabric only: the kinds the pattern suits
 *   ┌ products, as in the shop ──────────────────────────┐   + chooses one and goes on to the next thing;
 *   └─────────────────────────────────────────────────────┘   the photo opens its page, still in the wizard
 *
 * After the last thing, Your order: the pattern and everything chosen, then paying. Only things you chose go in the
 * bag, and choosing again swaps the one before. Nothing is bought until you pay.
 */

// ─── The list ──────────────────────────────────────────────────────────────────────────────────────────

/** The list in this browser, read after mount; `setList` after changing it */
export function useGetList(garmentId: string | undefined) {
  const mounted = useMounted()
  const [changed, setList] = useState<ShoppingList | null>(null)
  const list = changed?.garmentId === garmentId ? changed : mounted && garmentId ? loadShoppingList(garmentId) : null
  return { list, setList, mounted }
}

/** A thing's name: "Fabric", or the supply's own */
export const stepName = (garmentId: string, step: string) =>
  step === 'fabric' ? 'Fabric' : step === REVIEW ? 'Your order' : (findSupply(garmentId, step)?.name ?? step)

/** How much of it the size takes, when the pattern says: "0.3 m", "30 cm" */
function stepAmount(garmentId: string, step: string, list: ShoppingList) {
  if (step === 'fabric') return formatMeters(metersFor(getFabricNeed(garmentId), list.size))
  const supply = findSupply(garmentId, step)
  return supply ? amountFor(supply, list.size) : undefined
}

/** The length to put in the bag: the fabric for the size, else one */
const metersOf = (garmentId: string, step: string, list: ShoppingList) => (step === 'fabric' ? metersFor(getFabricNeed(garmentId), list.size) : 1)

/** Chooses a product for a thing: it goes in the bag, in place of the one chosen before */
export function chooseFor(list: ShoppingList, step: string, listing: FabricListing): ShoppingList {
  const before = list.picks?.[step]
  if (before && before !== listing.id) removeFromBag(before)
  addToBag({ listing, units: unitsFor(listing, metersOf(list.garmentId, step, list)), garmentId: list.garmentId })
  const next = { ...list, picks: { ...list.picks, [step]: listing.id } }
  saveShoppingList(next)
  return next
}

/** Takes a thing's product out again: out of the bag too */
function unchoose(list: ShoppingList, step: string): ShoppingList {
  const before = list.picks?.[step]
  if (before) removeFromBag(before)
  const picks = { ...list.picks }
  delete picks[step]
  const next = { ...list, picks }
  saveShoppingList(next)
  return next
}

/** A product's page in Sigrid, opened inside the wizard; null when the shop has no page here */
export function wizardProductHref(listing: FabricListing, garmentId: string, step: string) {
  const href = productHref(listing)
  return href ? `${href}${href.includes('?') ? '&' : '?'}for=${encodeURIComponent(garmentId)}&item=${encodeURIComponent(step)}` : undefined
}

// ─── The bar ───────────────────────────────────────────────────────────────────────────────────────────

/**
 * Where you are in the wizard: back, the pattern and the step count, the thing and how much, a segment per thing.
 * `actions` are the view's own ways on (Skip and Next on a step); `back` overrides where ‹ goes.
 */
export function GetWizardBar({
  garment,
  list,
  step,
  back,
  actions,
  className,
}: {
  garment: Pick<Garment, 'id' | 'name'>
  list: ShoppingList
  step: string
  back?: { href: string; label: string }
  actions?: React.ReactNode
  className?: string
}) {
  const at = step === REVIEW ? list.items.length : list.items.indexOf(step)
  const before = stepBefore(list, step)
  const backTo = back ?? (before ? { href: getStepHref(garment.id, before), label: `Back to ${stepName(garment.id, before).toLowerCase()}` } : { href: `/garment/${garment.id}`, label: `Back to ${garment.name}` })
  const amount = step === REVIEW ? undefined : stepAmount(garment.id, step, list)
  const total = list.items.length + 1

  return (
    <section aria-label="Getting what you need" className={cn('get-bar glass-panel', className)}>
      <div className="get-bar-row">
        <Button variant="outline" size="icon" nativeButton={false} render={<Link href={backTo.href} />} aria-label={backTo.label}>
          <IconChevronLeft />
        </Button>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="eyebrow truncate text-muted-foreground tabular-nums">
            For {garment.name} · {at + 1} of {total}
          </p>
          <h1 className="title-md truncate">
            {stepName(garment.id, step)}
            {amount && <span className="text-muted-foreground tabular-nums"> · {amount}</span>}
          </h1>
        </div>
        {actions && <div className="get-bar-actions">{actions}</div>}
      </div>
      {/* One segment per thing, then the order: filled up to where you are */}
      <ol className="flex gap-1" aria-hidden>
        {[...list.items, REVIEW].map((s, i) => (
          <li key={s} className={cn('h-0.5 flex-1 rounded-full', i <= at ? 'bg-brand' : 'stitch-track')} />
        ))}
      </ol>
    </section>
  )
}

// ─── A step ────────────────────────────────────────────────────────────────────────────────────────────

type Load = { key: string; state: 'loading' } | { key: string; state: 'done'; data: FabricSearchResponse } | { key: string; state: 'error' }

/** One thing on the list: the products that suit it, as in the shop. + chooses one and goes on */
export function GetStep({ garment, step }: { garment: Garment; step: string }) {
  const router = useRouter()
  const { list, setList, mounted } = useGetList(garment.id)
  const need = getFabricNeed(garment.id)
  const supply = step === 'fabric' ? null : findSupply(garment.id, step)
  const [kind, setKind] = useState('all')

  // The same search the shop makes for this pattern
  const query = supply?.search ? `q=${encodeURIComponent(supply.search)}` : garment.published ? `q=${encodeURIComponent(need.choices[0].query)}` : `garment=${garment.id}`
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${query}/${attempt}`
  const [result, setResult] = useState<Load | null>(null)
  const load: Load = result?.key === requestKey ? result : { key: requestKey, state: 'loading' }
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/api/fabrics?${query}`, { signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(30_000)]) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: FabricSearchResponse) => {
        if (!Array.isArray(data?.listings)) throw new Error('Unexpected answer')
        setResult({ key: requestKey, state: 'done', data })
      })
      .catch(() => !ctrl.signal.aborted && setResult({ key: requestKey, state: 'error' }))
    return () => ctrl.abort()
  }, [query, requestKey])

  if (!mounted) return <PageContainer />
  if (!list || !list.items.includes(step)) return <NoList garment={garment} />

  const next = stepAfter(list, step)
  const pick = list.picks?.[step]
  const meters = step === 'fabric' ? metersFor(need, list.size) : undefined
  const all = load.state === 'done' ? load.data.listings : []
  const matches = load.state === 'done' ? load.data.matches : undefined
  const shown = step === 'fabric' && kind !== 'all' && matches ? all.filter((l) => (matches[l.id] ?? []).includes(kind)) : all
  // The one you chose first, so it's there when you come back
  const listings = pick ? [...shown.filter((l) => l.id === pick), ...shown.filter((l) => l.id !== pick)] : shown

  // Nothing to get for it: noted for Your order, and a tool goes into Your tools for the next pattern
  const haveIt = () => {
    const updated = { ...list, have: [...(list.have ?? []).filter((x) => x !== step), step] }
    saveShoppingList(updated)
    setList(updated)
    if (supply?.tool) setInKit(step, true)
    router.push(getStepHref(garment.id, next))
  }

  const choose = (listing: FabricListing) => {
    if (listing.id === pick) {
      setList(unchoose(list, step))
      return
    }
    setList(chooseFor(list, step, listing))
    router.push(getStepHref(garment.id, next))
  }

  return (
    <PageContainer className="get-page">
      <GetWizardBar
        garment={garment}
        list={list}
        step={step}
        actions={
          <>
            <Button variant="ghost" onClick={haveIt} disabled={!!pick}>
              I have this
            </Button>
            <Button variant="ghost" nativeButton={false} render={<Link href={getStepHref(garment.id, next)} />} disabled={!!pick}>
              Skip
            </Button>
            <Button nativeButton={false} render={<Link href={getStepHref(garment.id, next)} />} disabled={!pick}>
              Next
              <IconChevronRight data-icon="inline-end" />
            </Button>
          </>
        }
      />

      {step === 'fabric' && need.choices.length > 1 && (
        <ChipGroup
          label="Kind of fabric"
          options={[{ value: 'all', label: 'All that suit it' }, ...need.choices.map((c) => ({ value: c.id, label: c.name }))]}
          value={[kind]}
          onValueChange={(v) => setKind(v[0] ?? 'all')}
        />
      )}

      {load.state === 'loading' && (
        <ProductGrid aria-busy="true" aria-label="Looking through the shops">
          <div className="tiles">
            {Array.from({ length: 8 }, (_, i) => (
              <div key={i} className="flex flex-col gap-3">
                <Skeleton className="aspect-square rounded-(--image-radius)" />
                <Skeleton className="h-4 w-4/5" />
              </div>
            ))}
          </div>
        </ProductGrid>
      )}

      {load.state === 'error' && (
        <StatusMessage status="error" title="The shops didn’t answer" action={<Button variant="outline" size="sm" onClick={() => setAttempt((a) => a + 1)}>Try again</Button>}>
          Nothing was chosen or bought. Check your connection and try again, or skip this for now.
        </StatusMessage>
      )}

      {load.state === 'done' &&
        (listings.length === 0 ? (
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <IconZoomQuestion />
              </EmptyMedia>
              <EmptyTitle>No shop has this right now</EmptyTitle>
              <EmptyDescription>Skip it for now. A local haberdashery will have it.</EmptyDescription>
            </EmptyHeader>
            {kind !== 'all' && (
              <EmptyContent>
                <Button variant="outline" onClick={() => setKind('all')}>Show all that suit it</Button>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <ProductGrid separate>
            <div className="tiles">
              {listings.map((l, i) => (
                <FabricCard
                  key={l.id}
                  eager={i < 4}
                  listing={l}
                  meters={meters}
                  size={sizeLabel(list.size, garment)}
                  href={wizardProductHref(l, garment.id, step)}
                  inBag={l.id === pick}
                  onToggleBag={() => choose(l)}
                />
              ))}
            </div>
          </ProductGrid>
        ))}
    </PageContainer>
  )
}

// ─── Your order ────────────────────────────────────────────────────────────────────────────────────────

/** The last step: the pattern and everything chosen, each opening its step to change it, then paying */
export function GetReview({ garment }: { garment: Garment }) {
  const router = useRouter()
  const { list, mounted } = useGetList(garment.id)
  const bag = useBag()
  const purchases = usePurchases()
  if (!mounted) return <PageContainer />
  if (!list) return <NoList garment={garment} />

  const needsPaying = paymentsEnabled && !!getCatalogItem(garment.id) && !purchases.garmentIds.includes(garment.id)
  const chosen = (step: string): BagItem | undefined => bag.find((b) => b.listing.id === list.picks?.[step])
  const lines = list.items.map((step) => ({ step, item: chosen(step) }))
  const fromShops = lines.flatMap((l) => (l.item ? [l.item] : []))
  const shopsTotal = fromShops.reduce((sum, b) => sum + approxEur(b.units * b.listing.unitPrice, b.listing.currency), 0)
  const finish = () => router.push(needsPaying ? `/garment/${garment.id}/checkout` : `/garment/${garment.id}?start=${list.size}`)

  return (
    <PageContainer className="get-page">
      <GetWizardBar garment={garment} list={list} step={REVIEW} />

      <div className="grid-12">
        <div className="col-wide flex flex-col gap-(--grid-gutter)">
          <Panel label="Your order">
            <PanelRow
              leading={<GarmentImage name={garment.name} photoSrc={garment.photo} sizes="40px" className="size-10 shrink-0 rounded-(--thumb-radius)" />}
              title={garment.name}
              detail={`Pattern and guide, ${sizeLabel(list.size, garment)} and every other size`}
              trailing={<span className="text-sm tabular-nums">€{garment.price}</span>}
            />
            {lines.map(({ step, item }) => {
              const Icon = step === 'fabric' ? FabricIcon : supplyIcon(findSupply(garment.id, step) ?? { id: step, name: step })
              return (
                <PanelRow
                  key={step}
                  href={getStepHref(garment.id, step)}
                  leading={
                    item?.listing.image ? (
                      <span className="relative size-10 shrink-0 overflow-hidden rounded-(--thumb-radius)">
                        <Image src={item.listing.image} alt="" fill sizes="40px" className="object-cover" />
                      </span>
                    ) : (
                      <span className="icon-bubble size-10">
                        <Icon aria-hidden className="size-5" />
                      </span>
                    )
                  }
                  title={stepName(garment.id, step)}
                  detail={item ? `${item.listing.title} · ${item.listing.sourceName}` : list.have?.includes(step) ? 'You have it' : 'Not chosen. You can get it later'}
                  trailing={item && <span className="text-sm tabular-nums">{formatMoney(item.units * item.listing.unitPrice, item.listing.currency)}</span>}
                />
              )
            })}
          </Panel>

          <Panel label="To pay" glass footer={
            <div className="flex flex-wrap justify-end gap-2">
              <Button size="lg" variant="outline" nativeButton={false} render={<Link href={getStepHref(garment.id, list.items[list.items.length - 1])} />}>
                <IconChevronLeft data-icon="inline-start" />
                Back
              </Button>
              <Button size="lg" onClick={finish}>
                {needsPaying && <IconLock data-icon="inline-start" />}
                {needsPaying ? `Pay for the pattern · €${garment.price}` : 'Start sewing'}
              </Button>
            </div>
          }>
            <DetailList
              items={[
                { label: 'The pattern, paid here', value: `€${garment.price}` },
                ...(fromShops.length > 0 ? [{ label: 'From the shops, paid at each shop', value: `about ${formatMoney(shopsTotal, 'EUR')}` }] : []),
              ]}
            />
            {fromShops.length > 0 && <p className="text-xs text-muted-foreground">What you chose is in your bag. You pay each shop from there, after the pattern.</p>}
          </Panel>
        </div>
      </div>
    </PageContainer>
  )
}

/** The list isn't in this browser: start again from the pattern */
function NoList({ garment }: { garment: Garment }) {
  return (
    <PageContainer>
      <Empty className="border">
        <EmptyHeader>
          <EmptyTitle>Nothing to get here</EmptyTitle>
          <EmptyDescription>This list isn’t in this browser. Start again from the pattern: nothing was bought.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <Button nativeButton={false} render={<Link href={`/garment/${garment.id}`} />}>
            Back to {garment.name}
          </Button>
        </EmptyContent>
      </Empty>
    </PageContainer>
  )
}
