'use client'

import { use, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconChecklist, IconArrowRight, IconListCheck, IconPrinter, IconShirt } from '@tabler/icons-react'

import { ActionBar } from '@/components/patterns/action-bar'
import { PageBreadcrumbs } from '@/components/patterns/page-breadcrumbs'
import { Panel, PanelRow, StepDot } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { CreatorAvatar } from '@/components/patterns/creator-avatar'
import { GarmentGallery } from '@/components/garment/GarmentGallery'
import { ProductGrid } from '@/components/patterns/product-grid'
import { GarmentCard } from '@/components/patterns/garment-card'
import { ProductDetail, ProductFacts } from '@/components/patterns/product-detail'
import { exploreHref, kindOf, subOf } from '@/lib/pattern-types'
import { garmentPhoto } from '@/lib/garment-photos'
import SizeSheet from '@/components/garment/SizeSheet'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { WhatYouNeedDialog } from '@/components/patterns/what-you-need'
import { suppliesFor } from '@/lib/fabric/supplies'
import { catalogGarments, creators, getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { paymentsEnabled } from '@/lib/payments'
import { getFabricNeed, metersFor } from '@/lib/fabric/needs'
import { formatMeters } from '@/lib/fabric/pricing'
import { loadProject, saveProject, type ProjectState } from '@/lib/projects'
import { loadSavedSize, sizeLabel } from '@/lib/sizes'
import type { StandardSize } from '@/lib/types'
import { PhotoLabel } from '@/components/patterns/photo-label'
import { toast } from 'sonner'

export default function GarmentDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const router = useRouter()
  const garment = getGarmentById(id)
  const fabricNeed = getFabricNeed(id)
  const creator = garment.isCreator && garment.creatorId ? creators.find((c) => c.id === garment.creatorId) : null
  // Stable per id: a published pattern's outline is rebuilt from storage on every call
  const guide = useMemo(() => getGuideOutline(id), [id])
  const totalSteps = guide?.steps.length ?? 0
  const supplies = suppliesFor(id)

  // Project state lives in the browser, so read it after mount
  const mounted = useMounted()
  // undefined = nothing changed on this page yet, so read what's saved
  const [started, setStarted] = useState<ProjectState | undefined>(undefined)
  const project = started ?? (mounted ? loadProject(id) : null)
  const profileSize = mounted ? loadSavedSize() : null
  const [needsOpen, setNeedsOpen] = useState(false)
  const [sizeSheetOpen, setSizeSheetOpen] = useState(false)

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
    setSizeSheetOpen(false)
    enterGuide()
  }

  const fabricSize = project?.size ?? (profileSize && garment.sizes.includes(profileSize) ? profileSize : null)
  const fabricMeters = metersFor(fabricNeed, fabricSize ?? (garment.sizes.includes('M') ? 'M' : garment.sizes[0]))

  // Every fabric the pattern recommends: "Cotton jersey · Organic cotton jersey · Viscose jersey"
  const fabricNames = fabricNeed.choices.map((c) => c.name).join(' · ')

  // Starting a project is what needs paying for, and the server checks it again before sending the guide
  const purchases = usePurchases()
  const needsPaying = paymentsEnabled && !!getCatalogItem(id) && !purchases.garmentIds.includes(id)

  // Paying happens on the pattern's own checkout page
  const buy = () => router.push(`/garment/${id}/checkout`)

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
            action: { label: 'Try again', onClick: () => router.push(`/garment/${id}/checkout`) },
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

  const onCta = () => (needsPaying ? buy() : inProgress ? enterGuide() : setSizeSheetOpen(true))
  const ctaLabel = needsPaying
    ? `Buy pattern · €${garment.price}`
    : inProgress
      ? 'Continue sewing'
      : finished
        ? 'Sew it again'
        : paymentsEnabled && getCatalogItem(id)
          ? 'Start sewing'
          : `Start sewing · €${garment.price}`
  const stepsRow = totalSteps > 0 && (
    <PanelRow
                  leading={<StepDot state={project ? 'active' : 'upcoming'}><IconListCheck className="size-3.5" /></StepDot>}
                  title={project ? (finished ? 'Every step done' : `Next: ${guide!.steps[done]?.title ?? ''}`) : `${totalSteps} steps`}
                  detail={project ? sizeLabel(project.size) : 'Stop after any step, your progress is saved.'}
                />
  )
  // Somewhere to go next: the same maker's other patterns, else something at the same level
  const fromMaker = creator ? catalogGarments.filter((g) => g.creatorId === creator.id && g.id !== id) : []
  const more = (fromMaker.length > 0 ? fromMaker : catalogGarments.filter((g) => g.difficulty === garment.difficulty && g.id !== id)).slice(0, 4)
  // The guide isn't written yet, so it can't be started or bought
  const comingSoon = mounted && totalSteps === 0
  const sizeRange = `${garment.sizes[0]}–${garment.sizes[garment.sizes.length - 1]}`

  const printHref = `/garment/${id}/pattern?print=true${project ? `&size=${project.size}` : ''}`

  // Not knowing what you own mustn't offer to sell you something you may have: check again first
  const ownershipUnknown = paymentsEnabled && purchases.failed && !project
  const cta = ownershipUnknown ? (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted-foreground">We couldn’t check which patterns you own. This is usually a connection problem.</p>
      <Button size="lg" className="w-full" onClick={() => purchases.refresh().catch(() => toast.error('Still couldn’t check. Look at your connection, then try again.'))}>
        Check again
      </Button>
    </div>
  ) : (
    <div className="flex flex-col gap-2">
      <Button size="lg" className="w-full" disabled={comingSoon || (paymentsEnabled && !project && purchases.loading)} onClick={onCta}>
        {comingSoon ? 'Guide coming soon' : ctaLabel}
        {inProgress && <IconArrowRight data-icon="inline-end" />}
      </Button>
      {comingSoon && <p className="text-center text-xs text-muted-foreground">The steps for this pattern are still being written. It can’t be bought or started until they’re ready.</p>}
    </div>
  )

  // The way back up, like a shop product's: Explore, its type, then the pattern
  const breadcrumbs = <PageBreadcrumbs items={[{ label: 'Explore', href: '/explore' }, { label: kindOf(garment).name, href: exploreHref(kindOf(garment)) }, ...(subOf(garment) ? [{ label: subOf(garment)!.name, href: exploreHref(kindOf(garment), subOf(garment)!) }] : []), { label: garment.name }]} />
  const facts = [
    { label: 'Level', value: garment.difficulty },
    { label: 'Time', value: garment.estimatedTime },
    { label: 'Sizes', value: sizeRange },
  ]

  return (
    <main>
      <ProductDetail
        breadcrumbs={breadcrumbs}
        photo={
          <GarmentGallery
            name={garment.name}
            className="product-image aspect-product rounded-(--image-radius) md:aspect-auto md:h-full"
            sizes="(min-width: 768px) 50vw, 100vw"
            priority
            photoSrc={garment.photo}
            photos={garment.photos}
          >
            {!garment.photo && garmentPhoto(garment.name) && <PhotoLabel className="absolute bottom-3 left-3">Inspiration photo</PhotoLabel>}
          </GarmentGallery>
        }
        header={{
          kicker: creator && (
            <Link href={`/creator/${creator.id}`} className="flex w-fit items-center gap-2 text-sm text-muted-foreground underline-offset-4 hover:text-foreground hover:underline">
              <CreatorAvatar creator={creator} size="sm" />
              {creator.handle}
            </Link>
          ),
          title: garment.name,
          price: `€${garment.price}`,
        }}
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
        <ProductFacts items={facts} />
        <p className="max-w-prose text-base text-muted-foreground">{garment.description}</p>
        <div className="hidden md:block">{cta}</div>

        {/* What's in it and what it takes: each row opens more, so the page itself stays short */}
        <Panel
          glass
          label={finished ? 'Finished' : project ? 'Your project' : 'What’s included'}
          meta={project ? `${done} / ${totalSteps}` : undefined}
          progress={project && totalSteps ? (done / totalSteps) * 100 : undefined}
        >
          {project && stepsRow}
          <PanelRow
            href={`/fabric?garment=${id}`}
            leading={<StepDot state="upcoming"><IconShirt className="size-3.5" /></StepDot>}
            title={fabricNames}
            detail={`${formatMeters(fabricMeters)}${fabricSize ? ` for ${sizeLabel(fabricSize)}` : ''} · Find fabric`}
          />
          {guide && guide.pieces > 0 && (
            <PanelRow
              leading={<StepDot state="upcoming"><IconPrinter className="size-3.5" /></StepDot>}
              title={`Pattern · ${guide.pieces} pieces`}
              detail={project ? `Ready to print in ${sizeLabel(project.size)}` : 'Ready once you choose a size'}
              trailing={
                project && (
                  <Button size="sm" variant="outline" nativeButton={false} render={<a href={printHref} target="_blank" rel="noopener" />}>
                    Print
                  </Button>
                )
              }
            />
          )}
          {!project && stepsRow}
          <PanelRow
            onClick={() => setNeedsOpen(true)}
            leading={<StepDot state="upcoming"><IconChecklist className="size-3.5" /></StepDot>}
            title="What you’ll need"
            detail={`${supplies.special.length + supplies.basics.length + 1} things`}
          />
        </Panel>

        {/* Phones: action stays reachable, just above the tab bar */}
        <ActionBar>{cta}</ActionBar>
      </ProductDetail>

      <WhatYouNeedDialog
        open={needsOpen}
        onOpenChange={setNeedsOpen}
        garmentId={id}
        fabric={{ name: 'Fabric', detail: `${formatMeters(fabricMeters)}${fabricSize ? ` for ${sizeLabel(fabricSize)}` : ''}: ${fabricNames}` }}
        supplies={supplies}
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
