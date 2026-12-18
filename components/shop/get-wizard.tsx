'use client'

import { createElement, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { IconCheck, IconChevronLeft, IconZoomQuestion } from '@tabler/icons-react'
import { AnimatePresence, motion } from 'motion/react'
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
import { FlyTarget, WizardFly, launchFly, photoOf, useLanding } from './wizard-fly'
import { waveIn } from './wizard-wave'
import { cachedListings, loadListings, queryFor, warmPhotos } from './wizard-data'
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
import { REVIEW, getStepHref, loadShoppingList, saveShoppingList, isSettled, type ShoppingList } from '@/lib/shopping-list'
import { useOpenOrder } from '@/lib/open-order'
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
  const next = { ...list, picks: { ...list.picks, [step]: listing.id }, skipped: list.skipped?.filter((s) => s !== step) }
  saveShoppingList(next)
  return next
}

/** Passes over a thing: settled, nothing bought, so the checkout no longer waits for it */
export function skipFor(list: ShoppingList, step: string): ShoppingList {
  const next = { ...list, skipped: [...new Set([...(list.skipped ?? []), step])] }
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

/** Text that changes in the panel rolls over: the old up and away, the new up from below (text only, never the glass) */
const roll = {
  initial: { y: 12, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -12, opacity: 0 },
  transition: { type: 'spring', visualDuration: 0.35, bounce: 0.12 },
} as const

type WizardRow = {
  step: string
  name: string
  Icon: SewingIcon
  detail?: string
  chosen: boolean
  image?: string
}

/** The first thing still without a product, after choosing one: you're sent on to what's left, else to your order */
export const firstOpen = (list: ShoppingList, except?: string) => list.items.find((s) => s !== except && !isSettled(list, s)) ?? REVIEW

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
          <span className="relative inline-flex overflow-hidden align-bottom">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={chosen} {...roll} className="inline-block">
                {chosen}
              </motion.span>
            </AnimatePresence>
          </span>{' '}
          of {list.items.length} chosen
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
/** A plain click moves in place when the wizard can; a new tab or window opens as a link always does */
const inPlace = (onGo: ((step: string) => void) | undefined, step: string) =>
  onGo
    ? (e: React.MouseEvent) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        onGo(step)
      }
    : undefined

function WizardList({ garmentId, rows, at, onGo }: { garmentId: string; rows: WizardRow[]; at: number; onGo?: (step: string) => void }) {
  const ref = useRef<HTMLOListElement>(null)
  const { landing, popped } = useLanding()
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
    <ol ref={ref} className="isolate flex flex-col gap-1" aria-label="What you’re getting">
      {rows.map((r, i) => (
        <li key={r.step}>
          <Link
            href={getStepHref(garmentId, r.step)}
            onClick={inPlace(onGo, r.step)}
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
            {/* The icon's place, where a chosen photo lands (WizardFly). The icon stays until the photo arrives, then
                the photo takes its place: a small square with rounded corners */}
            <FlyTarget id={r.step}>
              {r.image && landing !== r.step ? (
                <span className={cn('relative size-7 overflow-hidden rounded-(--thumb-radius)', popped === r.step && 'fly-pop')}>
                  <Image src={r.image} alt="" fill sizes="28px" className="object-cover" />
                </span>
              ) : (
                <StepDot state={r.chosen && landing !== r.step ? 'done' : i === at ? 'active' : 'upcoming'}>
                  {r.chosen && landing !== r.step ? (
                    // A check when what was chosen has no photo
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
            </FlyTarget>
            <span className="relative flex min-w-0 flex-1 flex-col">
              <span className={cn('truncate text-sm', i === at && 'font-medium')}>{r.name}</span>
              {r.detail && (
                // What it says rolls over when it changes: the amount, then what you chose
                <span className="relative flex overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={r.detail} {...roll} className="block truncate text-xs text-muted-foreground tabular-nums">
                      {r.detail}
                    </motion.span>
                  </AnimatePresence>
                </span>
              )}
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
  onGo,
  actions,
  className,
}: {
  garment: Pick<Garment, 'id' | 'name' | 'photo'>
  list: ShoppingList
  step: string
  /** Where ‹ goes instead of the thing before: from a product's page, back to all of its kind */
  back?: { href: string; label: string }
  /** Moves to another thing in place (the wizard's own steps); without it the rows are plain links */
  onGo?: (step: string) => void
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
        <WizardList garmentId={garment.id} rows={rows} at={at} onGo={onGo} />
      </div>
      <WizardFly />
      <footer className="container-foot flex flex-col gap-3 divider-top">
        {where}
        <WizardButtons garmentId={garment.id} rows={rows} at={at} actions={actions} back={back} onGo={onGo} />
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
  onGo,
}: {
  garmentId: string
  rows: WizardRow[]
  at: number
  actions?: React.ReactNode
  back?: { href: string; label: string }
  onGo?: (step: string) => void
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
      <Button
        variant="outline"
        size="icon"
        nativeButton={false}
        render={<Link href={to.href} onClick={!back && before ? inPlace(onGo, before.step) : undefined} />}
        aria-label={to.label}
      >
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
export function GetWizardLayout({
  wizard,
  slide = true,
  children,
}: {
  wizard: React.ComponentProps<typeof GetWizardPanel>
  /** A product's page slides in from the side you went; the wizard's own steps move card by card instead */
  slide?: boolean
  children: React.ReactNode
}) {
  const dir = useStepDirection(wizard.list, wizard.step)
  return (
    <PageContainer className="get-page">
      <div className="get-layout">
        <aside className="get-side">
          <GetWizardPanel {...wizard} />
        </aside>
        {/* Transform only, so the glass buttons on the cards keep their blur */}
        <motion.div
          initial={slide ? { x: dir * 32 } : false}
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

type Load = { state: 'loading' } | { state: 'done'; data: FabricSearchResponse } | { state: 'error' }

/** A thing's products: at once when they're already here, else fetched (once, shared with fetching ahead) */
function useListings(query: string) {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ key: string; load: Load } | null>(null)
  const key = `${query}/${attempt}`
  const cached = cachedListings(query)
  const load: Load = cached ? { state: 'done', data: cached } : result?.key === key ? result.load : { state: 'loading' }
  useEffect(() => {
    if (cachedListings(query)) return
    let live = true
    loadListings(query)
      .then((data) => live && setResult({ key, load: { state: 'done', data } }))
      .catch(() => live && setResult({ key, load: { state: 'error' } }))
    return () => {
      live = false
    }
  }, [query, key])
  return { load, retry: () => setAttempt((a) => a + 1) }
}

/**
 * The products of one thing, laid side by side with the next like pages: moving on pushes the whole area along in one
 * movement, the old thing out to one side while the next comes in from the other, both seen on the way (from the
 * right going on, from the left going back). Transform only, so the cards' glass buttons keep their blur; the track
 * clips just past its edge so nothing slides over the panel.
 */
export function StepTrack({ step, dir, children }: { step: string; dir: number; children: React.ReactNode }) {
  return (
    <div className="wizard-track">
      <AnimatePresence mode="popLayout" initial={false} custom={dir}>
        <motion.div
          key={step}
          custom={dir}
          variants={push}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ type: 'spring', visualDuration: 0.55, bounce: 0 }}
          className="flex flex-col gap-(--grid-gutter)"
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

const push = {
  enter: (dir: number) => ({ x: `${dir >= 0 ? 104 : -104}%` }),
  center: { x: '0%' },
  exit: (dir: number) => ({ x: `${dir >= 0 ? -104 : 104}%` }),
}

/**
 * The wizard (/garment/[id]/get?step=…): one page the whole way through. Moving between things only changes the
 * address (history.pushState), so the panel stays as it is (its line glides, its list keeps its place), and only
 * the products change: they give way, and the next thing's arrive as a wave from the side you went. The products
 * of everything still to come are fetched ahead, photos included, while you choose. Back and forward work as ever.
 */
export function GetFlow({ garment }: { garment: Garment }) {
  const router = useRouter()
  const params = useSearchParams()
  const step = params.get('step') ?? 'fabric'
  const { list, setList, mounted } = useGetList(garment.id)
  // The order stays open on your account, at the step you're on, until you pay or cancel it
  const { remember } = useOpenOrder()
  useEffect(() => {
    if (list) remember(list, step)
  }, [list, step, remember])
  const need = getFabricNeed(garment.id)
  const [kind, setKind] = useState('all')
  const { load, retry } = useListings(queryFor(garment, step))

  // Everything still to come, fetched ahead one after another, with the photos the first cards will show
  const ahead = list ? list.items.filter((s) => s !== step && !list.picks?.[s]).join(',') : ''
  useEffect(() => {
    let live = true
    ;(async () => {
      for (const s of ahead.split(',').filter(Boolean)) {
        if (!live) return
        const data = await loadListings(queryFor(garment, s)).catch(() => null)
        if (data) warmPhotos(data.listings)
      }
    })()
    return () => {
      live = false
    }
  }, [ahead, garment])

  // Which way the track moves: on from the thing before, or back (the browser's back and forward too)
  const index = (s: string) => (s === REVIEW ? (list?.items.length ?? 0) : (list?.items.indexOf(s) ?? 0))
  const [track, setTrack] = useState({ step, dir: 1 })
  const dir = track.step === step ? track.dir : Math.sign(index(step) - index(track.step)) || 1
  if (track.step !== step) setTrack({ step, dir })

  // Within one thing, the cards settle from just below when they've loaded after the placeholders, or another kind
  // of fabric is picked
  const phase = load.state === 'done' ? `done:${kind}` : load.state
  const seen = useRef({ step, phase })
  useLayoutEffect(() => {
    const before = seen.current
    seen.current = { step, phase }
    if (before.step === step && before.phase !== phase) waveIn(0, 'below')
  }, [step, phase])

  // An old link to the last step: past the last thing is the checkout
  useEffect(() => {
    if (step === REVIEW) router.replace(getStepHref(garment.id, REVIEW))
  }, [step, router, garment.id])

  if (!mounted || step === REVIEW) return <PageContainer />
  if (!list || !list.items.includes(step)) return <NoList garment={garment} />

  const open = firstOpen(list, step)
  // Skip settles this thing and goes on to what's still open: past the last, the checkout
  const afterSkip = firstOpen(list, step)
  const pick = list.picks?.[step]
  const meters = step === 'fabric' ? metersFor(need, list.size) : undefined
  const all = load.state === 'done' ? load.data.listings : []
  const matches = load.state === 'done' ? load.data.matches : undefined
  const shown = step === 'fabric' && kind !== 'all' && matches ? all.filter((l) => (matches[l.id] ?? []).includes(kind)) : all
  // The one you chose first, so it's there when you come back
  const listings = pick ? [...shown.filter((l) => l.id === pick), ...shown.filter((l) => l.id !== pick)] : shown

  // To another thing: only the address changes, and the track moves. Past the last thing is the checkout
  const go = (target: string) => {
    if (target === step) return
    if (target === REVIEW) return router.push(getStepHref(garment.id, REVIEW))
    setKind('all')
    // From md the products scroll in their own column; on a phone the page does
    const main = document.querySelector<HTMLElement>('.get-main')
    const box = main && main.scrollHeight > main.clientHeight ? main : null
    if ((box?.scrollTop ?? window.scrollY) > 0) (box ?? window).scrollTo({ top: 0, behavior: 'smooth' })
    window.history.pushState(null, '', getStepHref(garment.id, target))
  }
  const follow = (target: string) => (e: React.MouseEvent) => {
    // A plain click moves in place; a new tab or window opens as a link always does
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    go(target)
  }

  const choose = (listing: FabricListing) => {
    if (listing.id === pick) {
      setList(unchoose(list, step))
      return
    }
    const updated = chooseFor(list, step, listing)
    // Its photo hops into the thing's row and lands; only then on to the first thing still without a product.
    // With everything chosen you stay, and Next is the way to the checkout
    const after = firstOpen(updated)
    const flight = launchFly(step, photoOf(document, listing.id))
    setList(updated)
    if (after !== REVIEW) flight.then(() => go(after))
  }

  return (
    <GetWizardLayout
      slide={false}
      wizard={{
        garment,
        list,
        step,
        onGo: go,
        actions: (
          <>
            <Button
              size="lg"
              variant="outline"
              nativeButton={false}
              render={
                <Link
                  href={getStepHref(garment.id, afterSkip)}
                  onClick={(e) => {
                    setList(skipFor(list, step))
                    follow(afterSkip)(e)
                  }}
                />
              }
              disabled={!!pick}
            >
              Skip
            </Button>
            <Button size="lg" nativeButton={false} render={<Link href={getStepHref(garment.id, open)} onClick={follow(open)} />} disabled={!pick}>
              {/* Rolls over to Go to checkout once everything is chosen */}
              <span className="relative inline-flex overflow-hidden">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span key={open === REVIEW ? 'checkout' : 'next'} {...roll} className="inline-block">
                    {open === REVIEW ? 'Go to checkout' : 'Next'}
                  </motion.span>
                </AnimatePresence>
              </span>
            </Button>
          </>
        ),
      }}
    >
      <StepTrack step={step} dir={dir}>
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
              <Button variant="outline" size="sm" onClick={retry}>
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
                    eager={i < 8}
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
      </StepTrack>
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
