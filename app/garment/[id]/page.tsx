'use client'

import { use, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { IconArrowRight, IconCheck, IconListCheck, IconPrinter, IconShoppingBag } from '@tabler/icons-react'

import { PageBreadcrumbs } from '@/components/patterns/page-breadcrumbs'
import { Panel, PanelRow, StepDot } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { MakerByline, PatternCredit } from '@/components/patterns/creator-avatar'
import { GarmentGallery } from '@/components/garment/GarmentGallery'
import { ProductGrid } from '@/components/patterns/product-grid'
import { GarmentCard } from '@/components/patterns/garment-card'
import { ProductDetail } from '@/components/patterns/product-detail'
import { ReadMore } from '@/components/patterns/read-more'
import { exploreHref, kindOf, subOf } from '@/lib/pattern-types'
import { garmentPhoto } from '@/lib/garment-photos'
import SizeSheet from '@/components/garment/SizeSheet'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { PatternNeeds } from '@/components/patterns/pattern-needs'
import { BuyNeedsDialog } from '@/components/patterns/buy-needs'
import { getStepHref, loadShoppingList, saveShoppingList } from '@/lib/shopping-list'
import { catalogGarments, creators, getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { paymentsEnabled } from '@/lib/payments'
import { loadProject, saveProject, type ProjectState } from '@/lib/projects'
import { loadSavedSize, sizeLabel } from '@/lib/sizes'
import type { StandardSize } from '@/lib/types'
import { PhotoLabel } from '@/components/patterns/photo-label'
import { toast } from 'sonner'
import { checkoutHref } from '@/lib/checkout'
import { addPatternToBag, removePatternFromBag, usePatternBag } from '@/lib/pattern-bag'
import { useBagSheet } from '@/components/patterns/bag'
import { flyToBag } from '@/components/shop/wizard-fly'

export default function GarmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const garment = getGarmentById(id)
  const creator = garment.isCreator && garment.creatorId ? creators.find((c) => c.id === garment.creatorId) : null
  // Stable per id: a published pattern's outline is rebuilt from storage on every call
  const guide = useMemo(() => getGuideOutline(id), [id])
  const totalSteps = guide?.steps.length ?? 0

  // Project state lives in the browser, so read it after mount
  const mounted = useMounted()
  // undefined = nothing changed on this page yet, so read what's saved
  const [started, setStarted] = useState<ProjectState | undefined>(undefined)
  const project = started ?? (mounted ? loadProject(id) : null)
  const profileSize = mounted ? loadSavedSize() : null
  const [sizeSheetOpen, setSizeSheetOpen] = useState(false)
  // Before a pattern is started or bought: what it takes, and the chance to get what you're missing in the same order
  const [buyOpen, setBuyOpen] = useState(false)

  const done = project ? Math.min(project.completedUntil, totalSteps) : 0
  const finished = !!project && totalSteps > 0 && done >= totalSteps
  const inProgress = !!project && !finished

  const enterGuide = () => {
    router.push(`/garment/${id}/guide`)
  }

  const startProject = (size: StandardSize) => {
    if (needsPaying) return
    const next = { size, completedUntil: 0 }
    saveProject(id, next)
    setStarted(next)
    // The sheet stays until the guide is there
    enterGuide()
  }


  // Starting a project is what needs paying for, and the server checks it again before sending the guide
  const purchases = usePurchases()
  const needsPaying = paymentsEnabled && !!getCatalogItem(id) && !purchases.garmentIds.includes(id)

  const inBag = usePatternBag().includes(id)
  const { setOpen: openBag } = useBagSheet()
  // Paying happens on the pattern's own checkout page
  const buy = () => router.push(checkoutHref(id))

  // Back from Stripe: the server asks Stripe whether this payment is real and this person's.
  // Nothing here is believed from the link alone, and thanks are only said once the money is confirmed.
  const { refresh: refreshPurchases, loading: purchasesLoading } = purchases
  const confirming = useRef(false)
  // Bumped by "Check again", to ask Stripe once more
  const [confirmAttempt, setConfirmAttempt] = useState(0)
  useEffect(() => {
    const sessionId = new URLSearchParams(window.location.search).get('checkout_session')
    if (purchasesLoading || !sessionId || confirming.current) return
    confirming.current = true
    fetch(`/api/checkout/confirm?session_id=${encodeURIComponent(sessionId)}`, { cache: 'no-store', signal: AbortSignal.timeout(20_000) })
      .then((res) => (res.ok ? (res.json() as Promise<{ status: string }>) : Promise.reject(new Error(String(res.status)))))
      .then(async ({ status }) => {
        if (status === 'active') await refreshPurchases()
        router.replace(`/garment/${id}`)
        if (status === 'active') {
          toast.success('Thank you. The pattern is yours.')
          setSizeSheetOpen(true)
        } else if (status === 'processing') {
          toast.info('Your payment is still being processed. The pattern opens here as soon as it clears.', { duration: 10_000 })
        } else {
          toast.error('This payment didn’t go through, so nothing was charged and the pattern isn’t unlocked.', {
            duration: 10_000,
            action: { label: 'Try again', onClick: () => router.push(checkoutHref(id)) },
          })
        }
      })
      .catch(() => {
        // The link stays, so reloading tries again
        confirming.current = false
        toast.error('We couldn’t confirm your payment just now. If you paid, it’s safe and you won’t be charged again.', {
          duration: Infinity,
          action: { label: 'Check again', onClick: () => setConfirmAttempt((n) => n + 1) },
        })
      })
  }, [purchasesLoading, refreshPurchases, router, id, confirmAttempt])

  const onCta = () => (inProgress || finished ? (inProgress ? enterGuide() : setSizeSheetOpen(true)) : setBuyOpen(true))

  // From the buy dialog: one step per thing ticked, then your order (or straight to paying or sewing). Products
  // already chosen for a thing that's still ticked are kept, so coming back doesn't lose them
  // Going on to another page leaves the dialog open until that page is there, so this one never shows in between;
  // it only closes here when nothing comes next
  const continueFromNeeds = (size: StandardSize, items: string[]) => {
    const before = loadShoppingList(id)
    const picks = Object.fromEntries(Object.entries(before?.picks ?? {}).filter(([item]) => items.includes(item)))
    saveShoppingList({ garmentId: id, size, items, picks })
    // Getting things with it: the pattern goes in the bag too, so one checkout pays for all of it, from anywhere
    if (items.length > 0 && needsPaying) addPatternToBag(id)
    if (items.length > 0) router.push(getStepHref(id, items[0]))
    else if (needsPaying) buy()
    else startProject(size)
  }

  // The wizard's first step and the checkout load while the dialog is open, so going on is instant
  useEffect(() => {
    if (!buyOpen) return
    router.prefetch(`/garment/${id}/get`)
    router.prefetch(checkoutHref(id))
  }, [buyOpen, id, router])

  // Back from the shop's list, nothing left to pay: start in the size chosen before
  useEffect(() => {
    const start = new URLSearchParams(window.location.search).get('start') as StandardSize | null
    if (!start || !garment.sizes.includes(start) || needsPaying || loadProject(id)) return
    saveProject(id, { size: start, completedUntil: 0 })
    router.replace(`/garment/${id}/guide`)
  }, [needsPaying, garment.sizes, id, router])
  // What you came to do is sew it: the price rides along until it's yours
  const ctaLabel = needsPaying
    ? `Start sewing · €${garment.price}`
    : inProgress
      ? 'Continue sewing'
      : finished
        ? 'Sew it again'
        : `Start sewing · €${garment.price}`
  // A started project's next step, in the size it's sewn in
  const stepsRow = totalSteps > 0 && project && (
    <PanelRow
      leading={<StepDot state="active"><IconListCheck className="size-3.5" /></StepDot>}
      title={finished ? 'Every step done' : `Next: ${guide!.steps[done]?.title ?? ''}`}
      detail={sizeLabel(project.size, garment)}
    />
  )
  // Somewhere to go next: the same maker's other patterns, else something at the same level
  const fromMaker = creator ? catalogGarments.filter((g) => g.creatorId === creator.id && g.id !== id) : []
  const more = (fromMaker.length > 0 ? fromMaker : catalogGarments.filter((g) => g.difficulty === garment.difficulty && g.id !== id)).slice(0, 4)
  // The guide isn't written yet, so it can't be started or bought
  const comingSoon = mounted && totalSteps === 0
  // The sizes as the pattern names them: "Small, Medium, Large", or a range of letters
  const sizeRange = garment.sizeNames
    ? garment.sizes.map((s) => garment.sizeNames?.[s] ?? s).join(', ')
    : `${garment.sizes[0]}–${garment.sizes[garment.sizes.length - 1]}`

  const printHref = garment.patternPdf ?? `/garment/${id}/pattern?print=true${project ? `&size=${project.size}` : ''}`

  // Not knowing what you own mustn't offer to sell you something you may have: check again first
  const ownershipUnknown = paymentsEnabled && purchases.failed && !project
  const cta = ownershipUnknown ? (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">We couldn’t check which patterns you own. This is usually a connection problem.</p>
      <Button size="lg" className="w-full" onClick={() => purchases.refresh().catch(() => toast.error('We still couldn’t check. Look at your connection, then try again.'))}>
        Check again
      </Button>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      {/* Start sewing and the bag side by side where there's room: the same decision, two ways */}
      <div className="flex flex-col gap-2 md:flex-row md:[&>*]:flex-1">
        <Button size="lg" className="w-full" disabled={comingSoon || (paymentsEnabled && !project && purchases.loading)} onClick={onCta}>
          {comingSoon ? 'Guide coming soon' : ctaLabel}
          {inProgress && <IconArrowRight data-icon="inline-end" />}
        </Button>
        {/* To buy later, with other patterns and what the shop has: the same bag everywhere */}
        {needsPaying && !project && (
          <Button
            size="lg"
            variant="outline"
            className="w-full"
            aria-pressed={inBag}
            disabled={comingSoon || purchases.loading}
            onClick={() => {
              if (inBag) return removePatternFromBag(id)
              addPatternToBag(id)
              flyToBag(document.querySelector('.product-detail-layout img'))
              toast('Added to your bag.', { action: { label: 'View your bag', onClick: () => openBag(true) } })
            }}
          >
            {inBag ? <IconCheck data-icon="inline-start" /> : <IconShoppingBag data-icon="inline-start" />}
            {inBag ? 'In your bag' : 'Add to bag'}
          </Button>
        )}
      </div>
      {comingSoon && <p className="text-center text-xs text-muted-foreground">The steps for this pattern are still being written. It can’t be bought or started until they’re ready.</p>}
    </div>
  )

  // The way back up, like a shop product's: Explore, its type, then the pattern
  const breadcrumbs = <PageBreadcrumbs items={[{ label: 'Patterns', href: '/explore' }, { label: kindOf(garment).name, href: exploreHref(kindOf(garment)) }, ...(subOf(garment) ? [{ label: subOf(garment)!.name, href: exploreHref(kindOf(garment), subOf(garment)!) }] : []), { label: garment.name }]} />
  // Can I do this? The three facts you decide by; what you get goes under the price
  const summary = [
    { label: 'Level', value: garment.difficulty },
    { label: 'Time', value: garment.estimatedTime },
    { label: 'Sizes', value: sizeRange },
  ]
  const pieces = guide?.pieces ?? 0
  const included = `Printable pattern in every size${pieces > 0 ? ` (${pieces} ${pieces === 1 ? 'piece' : 'pieces'})` : ''}${totalSteps > 0 ? ` and a ${totalSteps}-step guide` : ' and a step-by-step guide'}`

  return (
    <main>
      <ProductDetail
        breadcrumbs={breadcrumbs}
        photo={
          <GarmentGallery
            name={garment.name}
            className="product-image aspect-product rounded-(--radius) md:aspect-auto md:h-full"
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
            photoSrc={garment.photo}
            photos={garment.photos}
          >
            {!garment.photo && garmentPhoto(garment.name) && <PhotoLabel className="absolute bottom-3 left-3">Inspiration photo</PhotoLabel>}
          </GarmentGallery>
        }
        header={{
          // Who made it, always: a maker on Sigrid, or the designer the pattern comes from
          kicker: creator ? <MakerByline creator={creator} /> : garment.credit && <PatternCredit credit={garment.credit} />,
          title: garment.name,
          price: `€${garment.price}`,
          meta: included,
        }}
        summary={summary}
        action={cta}
        status={
          // A started project: where you are, and the pattern to print
          project && (
            <Panel glass label={finished ? 'Finished' : 'Your project'} meta={`${done} / ${totalSteps}`} progress={totalSteps ? (done / totalSteps) * 100 : undefined}>
              {stepsRow}
              {guide && guide.pieces > 0 && (
                <PanelRow
                  leading={<StepDot state="upcoming"><IconPrinter className="size-3.5" /></StepDot>}
                  title="Print the pattern"
                  detail={`Ready in ${sizeLabel(project.size, garment)}`}
                  trailing={
                    <Button size="sm" variant="outline" nativeButton={false} render={<a href={printHref} target="_blank" rel="noopener" />}>
                      Print
                    </Button>
                  }
                />
              )}
            </Panel>
          )
        }
        aboutTitle="About this pattern"
        about={
          garment.description && (
            <ReadMore preview={garment.description} label="About this pattern">
              <p>{garment.description}</p>
            </ReadMore>
          )
        }
        more={
          more.length > 0 && (
            <ProductGrid label={fromMaker.length > 0 ? `More from ${creator!.handle}` : 'You might also like'}>
              <div className="tiles">
                {more.map((g) => (
                  <GarmentCard key={g.id} href={`/garment/${g.id}`} name={g.name} difficulty={g.difficulty} price={g.price} photoSrc={g.photo} photos={g.photos} />
                ))}
              </div>
            </ProductGrid>
          )
        }
      >
        {/* What it takes, as plain lists: nothing here is included, so it never says so */}
        {/* Opens in your size: keyed, since your size is only known after mount */}
        <PatternNeeds key={project?.size ?? profileSize ?? 'none'} garment={garment} initialSize={project?.size ?? profileSize} />

      </ProductDetail>

      <BuyNeedsDialog
        key={buyOpen ? 'open' : 'closed'}
        garment={garment}
        open={buyOpen}
        onOpenChange={setBuyOpen}
        initialSize={project?.size ?? (profileSize && garment.sizes.includes(profileSize) ? profileSize : garment.sizes.includes('M') ? 'M' : garment.sizes[0])}
        onContinue={continueFromNeeds}
      />
      <SizeSheet
        garment={garment}
        open={sizeSheetOpen}
        onClose={() => setSizeSheetOpen(false)}
        initialSize={project?.size ?? profileSize}
        onConfirm={startProject}
      />
    </main>
  )
}
