'use client'

import { createElement, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconCheck, IconChevronLeft, IconZoomQuestion } from '@tabler/icons-react'
import { motion } from 'motion/react'
import { cn } from 'cn'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Skeleton } from '@/components/ui/skeleton'
import { FabricIcon, type SewingIcon } from '@/components/icons/sewing-icons'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { ChipGroup } from '@/components/patterns/chip-group'
import { ProgressSegments } from '@/components/patterns/progress-segments'
import { FabricCard } from '@/components/patterns/fabric-card'
import { PageContainer } from '@/components/patterns/page-header'
import { ease } from '@/components/patterns/reveal'
import { WizardFly, launchFly, photoOf, useLanding } from './wizard-fly'
import { StepDot } from '@/components/patterns/panel'
import { ProductGrid } from '@/components/patterns/product-grid'
import { StatusMessage } from '@/components/patterns/status-message'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { useMounted } from '@/hooks/use-mounted'
import { addToBag, removeFromBag, useBag } from '@/lib/fabric/bag'
import { getFabricNeed, metersFor } from '@/lib/fabric/needs'
import { formatMeters, unitsFor } from '@/lib/fabric/pricing'
import { amountFor, findSupply } from '@/lib/fabric/supplies'
import type { FabricListing, FabricSearchResponse } from '@/lib/fabric/types'
import { productHref } from '@/lib/shop/href'
import { REVIEW, getStepHref, loadShoppingList, saveShoppingList, stepAfter, type ShoppingList } from '@/lib/shopping-list'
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
  addToBag({
    listing,
    units: unitsFor(listing, metersOf(list.garmentId, step, list)),
    garmentId: list.garmentId,
  })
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

// ─── Where you are: the panel ───────────────────────────────────────────────────

type WizardRow = {
  step: string
  name: string
  Icon: SewingIcon
  detail?: string
  chosen: boolean
  image?: string
}

/** The first thing still without a product, after choosing one: you're sent on to what's left, else to your order */
export const firstOpen = (list: ShoppingList, except?: string) => list.items.find((s) => s !== except && !list.picks?.[s]) ?? REVIEW

/** Everything the panel and the bar show: each thing with its picture and how much, or what you chose for it */
function useWizard(garment: Pick<Garment, 'id' | 'name'>, list: ShoppingList, step: string) {
  const bag = useBag()
  // Only the things: past the last one is the checkout, its own page
  const steps = list.items
  const at = steps.indexOf(step)
  const rows: WizardRow[] = steps.map((s) => {
    const picked = bag.find((b) => b.listing.id === list.picks?.[s])
    return {
      step: s,
      name: stepName(garment.id, s),
      Icon: s === 'fabric' ? FabricIcon : supplyIcon(findSupply(garment.id, s) ?? { id: s, name: s }),
      detail: picked ? picked.listing.title : stepAmount(garment.id, s, list),
      chosen: !!picked,
      image: picked?.listing.image,
    }
  })
  const chosen = rows.filter((r) => r.chosen).length
  // Like the guide's foot: where you are, then the line. A piece is filled once something is chosen for it
  const where = (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <p className="eyebrow min-w-0 truncate text-muted-foreground">{rows[at]?.name}</p>
        <p className="shrink-0 text-xs font-medium text-brand-ink tabular-nums">
          {chosen} of {list.items.length} chosen
        </p>
      </div>
      <ProgressSegments
        animateId="wizard"
        label="Getting what you need"
        valueText={`${chosen} of ${list.items.length} chosen`}
        segments={rows.map((r, i) => ({
          key: r.step,
          size: 1,
          done: r.chosen ? 1 : 0,
          current: i === at,
        }))}
      />
    </div>
  )
  return { at, rows, where, current: rows[at] }
}

/** The pattern it's all for: its photo and its name */
function WizardPattern({ garment }: { garment: Pick<Garment, 'id' | 'name' | 'photo'> }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <GarmentImage name={garment.name} photoSrc={garment.photo} sizes="48px" className="size-12 shrink-0 rounded-(--thumb-radius)" />
      <div className="flex min-w-0 flex-col">
        <p className="text-xs text-muted-foreground">Getting what you need for</p>
        <p className="title-sm truncate">{garment.name}</p>
      </div>
    </div>
  )
}

/**
 * Every thing to get, then Your order, as the guide lists its steps: a dot with its picture (a check once something
 * is chosen for it), its name, how much or what you chose. The one on screen has the chosen line. Any row opens its
 * thing, in any order.
 */
function WizardList({ garmentId, rows, at, onPick }: { garmentId: string; rows: WizardRow[]; at: number; onPick?: () => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const landing = useLanding()
  // The row you're on is brought into view inside the panel (only the panel's list moves, never the page)
  useEffect(() => {
    const row = ref.current?.querySelector<HTMLElement>('[aria-current="step"]')
    const box = row?.closest<HTMLElement>('.wizard-scroll')
    if (!row || !box) return
    const top = row.offsetTop - box.offsetTop
    if (top < box.scrollTop || top + row.offsetHeight > box.scrollTop + box.clientHeight) {
      const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      box.scrollTo({
        top: top - box.clientHeight / 3,
        behavior: still ? 'auto' : 'smooth',
      })
    }
  }, [at])
  return (
    <ol ref={ref} className="flex flex-col gap-1" aria-label="What you’re getting">
      {rows.map((r, i) => (
        <li key={r.step}>
          <Link
            href={getStepHref(garmentId, r.step)}
            onClick={onPick}
            aria-current={i === at ? 'step' : undefined}
            className="guide-step wizard-step relative flex w-full items-center gap-3 rounded-(--control-radius) px-2.5 py-2 text-left outline-none"
          >
            {/* The chosen line, as one bubble that glides from the row you left to the row you're on */}
            {i === at && (
              <motion.span
                layoutId="wizard-current"
                aria-hidden
                className="wizard-step-marker"
                transition={{ type: 'spring', bounce: 0.22, duration: 0.5 }}
              />
            )}
            {r.image ? (
              // What you chose: its photo in place of the icon, a small square with rounded corners. The photo flies
              // here from where you chose it (WizardFly)
              <span data-fly-target={r.step} className={cn('relative size-8 shrink-0 overflow-hidden rounded-(--thumb-radius)', landing === r.step && 'invisible')}>
                <Image src={r.image} alt="" fill sizes="32px" className="object-cover" />
              </span>
            ) : (
              <StepDot state={r.chosen ? 'done' : i === at ? 'active' : 'upcoming'}>
                {r.chosen ? (
                  // A check that lands once something is chosen
                  <motion.span
                    key="chosen"
                    initial={{ scale: 0.4, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', bounce: 0.3, duration: 0.45 }}
                    className="flex"
                  >
                    <IconCheck size={14} />
                  </motion.span>
                ) : (
                  createElement(r.Icon, { className: 'size-3.5' })
                )}
              </StepDot>
            )}
            <span className="relative flex min-w-0 flex-1 flex-col">
              <span className={cn('truncate text-sm', i === at && 'font-medium')}>{r.name}</span>
              {r.detail && <span className="truncate text-xs text-muted-foreground tabular-nums">{r.detail}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  )
}

/**
 * The wizard's panel, built exactly as the guide's step card: one glass container that fills its column; inside it
 * only the list scrolls, and the foot (where you are, the line, then the buttons) is always in view.
 *
 *   [photo] Getting what you need for / Toiletry Bag
 *   (✓) Lining fabric · Velvet …
 *   ((o) Fabric · 0.3 m)                 the one on screen
 *   ( ) Zip · 30 cm
 *   ( ) Your order
 *   ───────────────────────────────
 *   FABRIC                    1 of 3 chosen
 *   ▬▬▬ ███ ▭▭▭ ▭▭▭
 *   [‹]  [ Skip ]  [ Next ]
 */
export function GetWizardPanel({
  garment,
  list,
  step,
  back,
  actions,
  className,
}: {
  garment: Pick<Garment, 'id' | 'name' | 'photo'>
  list: ShoppingList
  step: string
  /** Where ‹ goes instead of the thing before: from a product's page, back to all of its kind */
  back?: { href: string; label: string }
  /** The step's own buttons, after ‹ */
  actions?: React.ReactNode
  className?: string
}) {
  const { at, rows, where } = useWizard(garment, list, step)
  return (
    <section
      aria-label="Getting what you need"
      className={cn('glass-panel step-card flex min-h-0 flex-1 flex-col overflow-hidden rounded-(--radius) border', className)}
    >
      <div className="wizard-scroll container-pad flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto">
        <WizardPattern garment={garment} />
        <WizardList garmentId={garment.id} rows={rows} at={at} />
      </div>
      <WizardFly />
      <footer className="container-foot flex flex-col gap-3 divider-top">
        {where}
        <WizardButtons garmentId={garment.id} rows={rows} at={at} actions={actions} back={back} />
      </footer>
    </section>
  )
}

/** As under the guide's card: ‹ to the thing before (or back to the pattern), then the step's own buttons */
function WizardButtons({
  garmentId,
  rows,
  at,
  actions,
  back,
}: {
  garmentId: string
  rows: WizardRow[]
  at: number
  actions?: React.ReactNode
  back?: { href: string; label: string }
}) {
  const before = rows[at - 1]
  const to =
    back ??
    (before
      ? {
          href: getStepHref(garmentId, before.step),
          label: `Back to ${before.name.toLowerCase()}`,
        }
      : { href: `/garment/${garmentId}`, label: 'Back to the pattern' })
  return (
    <div className="flex items-center gap-2">
      <Button variant="outline" size="icon" nativeButton={false} render={<Link href={to.href} />} aria-label={to.label}>
        <IconChevronLeft />
      </Button>
      <div className="flex flex-1 gap-2 [&>*]:flex-1">{actions}</div>
    </div>
  )
}

/**
 * A wizard page, laid out as the guide: the panel in the narrow column, beside the products or a product's page.
 * On a phone the same panel sits above them.
 */
export function GetWizardLayout({ wizard, children }: { wizard: React.ComponentProps<typeof GetWizardPanel>; children: React.ReactNode }) {
  const dir = useStepDirection(wizard.list, wizard.step)
  return (
    <PageContainer className="get-page">
      <div className="get-layout">
        <aside className="get-side">
          <GetWizardPanel {...wizard} />
        </aside>
        {/* What's on screen slides in from the side you went: from the right going on, from the left going back.
            Transform only, so the glass buttons on the cards keep their blur */}
        <motion.div
          key={wizard.step}
          initial={{ x: dir * 32 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.4, ease }}
          className="get-main flex min-w-0 flex-col gap-(--grid-gutter)"
        >
          {children}
        </motion.div>
      </div>
    </PageContainer>
  )
}

/** 1 going on, −1 going back, 0 on arrival: from where the last step of this list was */
function useStepDirection(list: ShoppingList, step: string) {
  const [dir] = useState(() => {
    if (typeof window === 'undefined') return 0
    const steps = list.items
    const key = `sigrid_wizard_at_${list.garmentId}`
    const last = Number(sessionStorage.getItem(key) ?? NaN)
    const now = steps.indexOf(step)
    return Number.isNaN(last) || last === now ? 0 : now > last ? 1 : -1
  })
  useEffect(() => {
    sessionStorage.setItem(`sigrid_wizard_at_${list.garmentId}`, String(list.items.indexOf(step)))
  }, [list, step])
  return dir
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
  const query = supply?.search
    ? `q=${encodeURIComponent(supply.search)}`
    : garment.published
      ? `q=${encodeURIComponent(need.choices[0].query)}`
      : `garment=${garment.id}`
  const [attempt, setAttempt] = useState(0)
  const requestKey = `${query}/${attempt}`
  const [result, setResult] = useState<Load | null>(null)
  const load: Load = result?.key === requestKey ? result : { key: requestKey, state: 'loading' }
  useEffect(() => {
    const ctrl = new AbortController()
    fetch(`/api/fabrics?${query}`, {
      signal: AbortSignal.any([ctrl.signal, AbortSignal.timeout(30_000)]),
    })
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

  const choose = (listing: FabricListing) => {
    if (listing.id === pick) {
      setList(unchoose(list, step))
      return
    }
    const updated = chooseFor(list, step, listing)
    // Its photo flies into the thing's row in the panel
    launchFly(step, listing.image, photoOf(document, listing.id))
    setList(updated)
    // On to the first thing still without a product, wherever you came from. With everything chosen you stay,
    // and Next is the way to the checkout
    const open = firstOpen(updated)
    if (open !== REVIEW) router.push(getStepHref(garment.id, open))
  }

  return (
    <GetWizardLayout
      wizard={{
        garment,
        list,
        step,
        actions: (
          <>
            <Button size="lg" variant="outline" nativeButton={false} render={<Link href={getStepHref(garment.id, next)} />} disabled={!!pick}>
              Skip
            </Button>
            <Button size="lg" nativeButton={false} render={<Link href={getStepHref(garment.id, firstOpen(list, step))} />} disabled={!pick}>
              {firstOpen(list, step) === REVIEW ? 'Go to checkout' : 'Next'}
            </Button>
          </>
        ),
      }}
    >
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
        <StatusMessage
          status="error"
          title="The shops didn’t answer"
          action={
            <Button variant="outline" size="sm" onClick={() => setAttempt((a) => a + 1)}>
              Try again
            </Button>
          }
        >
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
                <Button variant="outline" onClick={() => setKind('all')}>
                  Show all that suit it
                </Button>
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
    </GetWizardLayout>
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
