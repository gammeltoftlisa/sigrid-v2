'use client'

import { useState, use, useEffect, useRef } from 'react'
import Link from 'next/link'
import { cn } from 'cn'
import { useRouter } from 'next/navigation'
import { IconInfoCircle, IconListNumbers, IconNeedleThread } from '@tabler/icons-react'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getGarmentById } from '@/lib/data'
import { useGarmentGuide } from '@/hooks/use-garment-guide'
import { Spinner } from '@/components/ui/spinner'
import type { Garment, StandardSize } from '@/lib/types'
import { loadProject, saveProject } from '@/lib/projects'
import { useSewingVersion } from '@/hooks/use-mounted'
import { logStepDone } from '@/lib/activity'
import SizeSheet from '@/components/garment/SizeSheet'
import StepCard from '@/components/sewing/StepCard'
import StepsList from '@/components/sewing/StepsList'
import { PanelSheet } from '@/components/patterns/panel-sheet'
import { PageBreadcrumbs } from '@/components/patterns/page-breadcrumbs'
import CompletionDialog from '@/components/sewing/CompletionDialog'
import { clearNeedsOrder } from '@/lib/needs-order'
import { GuideStage } from '@/components/sewing/stage/GuideStage'
import { filmsFor } from '@/components/sewing/stage/films'
import { GuideBench } from '@/components/sewing/GuideBench'
import { getFilms } from '@/lib/films'
import GuideSetup, { GuideDetails } from '@/components/sewing/GuideSetup'
import { fillSteps } from '@/lib/guide-values'

export default function GuidePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const garment = getGarmentById(id)
  const { guide, state: guideState, retry: retryGuide } = useGarmentGuide(id)
  const router = useRouter()

  // completedUntil: index of the step currently being worked on (0..n-1 are done)
  const [completedUntil, setCompletedUntil] = useState(0)
  // viewStep: which step is shown on the card (can preview any step independently)
  const [viewStep, setViewStep] = useState(0)

  // The project (size + progress). Without one (or to sew it again) the guide starts with Before you start
  const [size, setSize] = useState<StandardSize | null>(null)
  const [setup, setSetup] = useState<{ size: StandardSize | null } | null>(null)
  const again = useRef<boolean | null>(null)
  const [sizeSheetOpen, setSizeSheetOpen] = useState(false)
  const [doneOpen, setDoneOpen] = useState(false)
  // The last step is done: its film winds on to the finished thing before the celebration opens
  const [finishing, setFinishing] = useState(false)
  // The whole guide, on demand: the step card shows one step at a time
  const [stepsOpen, setStepsOpen] = useState(false)
  // Before you start, again, from inside the guide: the size, what you need, the pattern
  const [detailsOpen, setDetailsOpen] = useState(false)
  // Bumped when the project restarts so the step list rebuilds from scratch
  const [runId, setRunId] = useState(0)
  // Re-read when progress made on another device arrives
  const sewingVersion = useSewingVersion()
  useEffect(() => {
    // Wait for the guide: resuming against an empty one would reset the saved progress to 0
    if (guideState !== 'ready') return
    const query = new URLSearchParams(window.location.search)
    // "Sew it again" is read once: after Start the same visit goes on to the steps
    if (again.current === null) again.current = query.get('again') === '1'
    const project = loadProject(id)
    // Nothing started yet, or sewing it again: Before you start, with a size already chosen if there is one
    if (!project || again.current) {
      setSetup({ size: (query.get('size') as StandardSize | null) ?? null })
      return
    }
    const total = guide?.steps.length ?? 0
    const last = Math.max(0, total - 1)
    // completedUntil === total means every step is done
    const resumeAt = Math.min(project.completedUntil, total)
    // Reading saved progress from localStorage has to wait until after hydration
    setSize(project.size)
    setCompletedUntil(resumeAt)
    setViewStep(Math.min(resumeAt, last))
    setSetup(null)
  }, [id, guide, guideState, sewingVersion])


  // Before you start is done: the project begins at step 1
  const start = (next: StandardSize) => {
    again.current = false
    saveProject(id, { size: next, completedUntil: 0 })
    setSize(next)
    setCompletedUntil(0)
    setViewStep(0)
    setRunId((n) => n + 1)
    setSetup(null)
    router.replace(`/garment/${id}/guide`)
  }

  // Remember progress so leaving and coming back resumes where you were
  useEffect(() => {
    if (size) saveProject(id, { size, completedUntil })
  }, [id, size, completedUntil])

  const changeSize = (next: StandardSize) => {
    saveProject(id, { size: next, completedUntil: 0 })
    setSize(next)
    setCompletedUntil(0)
    setViewStep(0)
    setRunId((n) => n + 1)
    setSizeSheetOpen(false)
  }

  // Desktop: ← → move through steps (viewing only, never marks anything done)
  useEffect(() => {
    const total = guide?.steps.length ?? 0
    const onKey = (e: KeyboardEvent) => {
      if (sizeSheetOpen || doneOpen || stepsOpen || detailsOpen || e.metaKey || e.ctrlKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))) return
      if (e.key === 'ArrowRight') setViewStep((v) => Math.min(v + 1, total - 1))
      if (e.key === 'ArrowLeft') setViewStep((v) => Math.max(v - 1, 0))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [guide, sizeSheetOpen, doneOpen, stepsOpen, detailsOpen])

  // Not bought: the garment page offers it
  if (guideState === 'locked') {
    router.replace(`/garment/${id}`)
    return null
  }

  if (guideState === 'loading' || guideState === 'error') {
    return (
      <main className="guide-page">
        <GuideTopBar garment={garment} />
        <div className="px-4 pb-6 md:pr-8 md:pl-4">
          <Empty className="border">
            <EmptyHeader>
              {guideState === 'loading' ? <Spinner /> : <EmptyMedia variant="icon"><IconNeedleThread /></EmptyMedia>}
              <EmptyTitle>{guideState === 'loading' ? 'Opening your guide' : 'The guide didn’t open'}</EmptyTitle>
              {guideState === 'error' && <EmptyDescription>This is usually a connection problem. Your progress is safe.</EmptyDescription>}
            </EmptyHeader>
            {guideState === 'error' && (
              <EmptyContent>
                <Button onClick={retryGuide}>Try again</Button>
              </EmptyContent>
            )}
          </Empty>
        </div>
      </main>
    )
  }

  if (!guide || guide.steps.length === 0) {
    return (
      <main className="guide-page">
        <GuideTopBar garment={garment} />
        <div className="px-4 pb-6 md:pr-8 md:pl-4">
          <Empty className="border">
            <EmptyHeader>
              <EmptyMedia variant="icon"><IconNeedleThread /></EmptyMedia>
              <EmptyTitle>This guide is still being written</EmptyTitle>
              <EmptyDescription>We’re writing the steps for this garment carefully. They’ll appear here when they’re ready.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button variant="outline" nativeButton={false} render={<Link href={`/garment/${id}`} />}>Go back</Button>
            </EmptyContent>
          </Empty>
        </div>
      </main>
    )
  }

  // The bag's older drawn scenes, for its steps the film library has no film for yet
  const scenes = filmsFor(id, size ?? setup?.size ?? null, garment.photo)
  // This size's numbers written into the steps
  // Before you start shows the guide behind it, in the size being chosen
  const steps = fillSteps(guide, size ?? setup?.size ?? null)
  const isLast = completedUntil === steps.length - 1
  const shown = steps[Math.min(viewStep, steps.length - 1)]
  const films = getFilms(shown?.films)
  const stage = scenes && shown && films.length === 0 ? scenes[shown.id] ?? null : null
  const hasPicture = films.length > 0 || !!stage
  const allDone = completedUntil >= steps.length

  // Mark current step done and advance
  const advance = () => {
    if (allDone) { setDoneOpen(true); return }
    // Remember when each step was done, for streaks and the dashboard on Home
    logStepDone({ garmentId: id, step: completedUntil, action: steps[completedUntil].action })
    if (isLast) {
      // Last step: everything is done. The film shows it finished, then the celebration opens over the guide
      setCompletedUntil(steps.length)
      if (hasPicture && !stage) setFinishing(true)
      else setDoneOpen(true)
      // Made with what was ordered: next time it's asked for fresh
      clearNeedsOrder(id)
    } else {
      const next = completedUntil + 1
      setCompletedUntil(next)
      // Only move the view if the user is looking at the active step. If they're previewing
      // a different step, leave it there so the card doesn't jump to an unexpected step.
      if (viewStep === completedUntil) setViewStep(next)
    }
  }

  // Show any step: never changes what's done
  const preview = (index: number) => {
    const to = Math.max(0, Math.min(index, steps.length - 1))
    if (to === viewStep) return
    setViewStep(to)
  }

  return (
    <main className="guide-page">
      <GuideTopBar garment={garment}>
        {size && !setup && (
          <>
            <Button variant="outline" size="sm" onClick={() => setStepsOpen(true)} aria-label="All steps">
              <IconListNumbers data-icon="inline-start" />
              <span className="max-sm:sr-only">All steps</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => setDetailsOpen(true)} aria-label="Details">
              <IconInfoCircle data-icon="inline-start" />
              <span className="max-sm:sr-only">Details</span>
            </Button>
          </>
        )}
      </GuideTopBar>

      <SizeSheet
        garment={garment}
        open={sizeSheetOpen}
        onClose={() => setSizeSheetOpen(false)}
        initialSize={size}
        onConfirm={changeSize}
        progress={size ? { size, done: Math.min(completedUntil, steps.length), total: steps.length } : undefined}
      />


      <CompletionDialog garment={garment} open={doneOpen} onClose={() => setDoneOpen(false)} />

      {size && (
        <GuideDetails
          prints={guide.pieces.length > 0}
          garment={garment}
          size={size}
          open={detailsOpen}
          onOpenChange={setDetailsOpen}
          onChangeSize={() => {
            setDetailsOpen(false)
            setSizeSheetOpen(true)
          }}
        />
      )}

      <PanelSheet
        open={stepsOpen}
        onOpenChange={setStepsOpen}
        title="All steps"
        description={`${Math.min(completedUntil, steps.length)} of ${steps.length} done. Pick one to see it; nothing is marked done.`}
      >
        <div className="container-body flex min-h-0 flex-1 flex-col overflow-y-auto">
          <StepsList
            key={runId}
            steps={steps}
            completedUntil={completedUntil}
            viewStep={viewStep}
            keepSections={guide.keepSections}
            sectionIcons={guide.sectionIcons}
            onPick={(i) => {
              preview(i)
              setStepsOpen(false)
            }}
          />
        </div>
      </PanelSheet>

      <h1 className="sr-only">{garment.name}: sewing guide</h1>
      {/* One step at a time: the card to read and act on, in the middle of the page. Its film is beside it. */}
      <div className="guide-body px-4 pb-3 md:pr-8 md:pb-6 md:pl-4">
        {/* Before you start sits over the guide: step 1 already shows behind it */}
        {setup && <GuideSetup garment={garment} prints={guide.pieces.length > 0} initialSize={setup.size} onStart={start} onClose={() => router.push(`/garment/${id}`)} />}
        {(size || setup) && (
          <div inert={!!setup} className={hasPicture ? "order-last flex min-h-0 flex-1 flex-col md:order-none md:col-span-6 lg:col-span-5 xl:col-span-4" : "flex min-h-0 flex-1 flex-col md:col-span-8 md:col-start-3 lg:col-span-6 lg:col-start-4"}>
            <StepCard
              key={runId}
              steps={steps}
              parts={guide.parts}
              viewStep={viewStep}
              completedUntil={completedUntil}
              garmentName={garment.name}
              onNext={setup ? () => {} : advance}
              onPreview={setup ? () => {} : preview}
            />
          </div>
        )}
        {/* Beside the card: the parts put aside, and under them the step's film: what you do, the whole way along, then the result */}
        {(size || setup) && hasPicture && (
          <div inert={!!setup} className={cn("guide-picture md:col-span-6 lg:col-span-7 xl:col-span-8", guide.parts && "guide-picture-parts")}>
            {stage ? (
              <GuideStage scene={stage} label={`${shown.title}: how it's done`} />
            ) : (
              <GuideBench key={runId} steps={steps} parts={guide.parts} viewStep={Math.min(viewStep, steps.length - 1)} still={!!setup} finishing={finishing && viewStep >= steps.length - 1} onFinished={() => { setFinishing(false); setDoneOpen(true) }} onPick={preview} />
            )}
          </div>
        )}
      </div>
    </main>
  )
}

/** The same top line as every screen: where you are, and this project's settings on the right. */
function GuideTopBar({ garment, children }: { garment: Garment; children?: React.ReactNode }) {
  return (
    <div className="shrink-0 px-4 md:pr-8 md:pl-4">
      <div className="top-bar flex h-14 items-center gap-2">
        {/* Phones: just the garment, so nothing gets cut off; the full trail from sm */}
        <Link href={`/garment/${garment.id}`} className="min-w-0 truncate text-sm font-medium underline-offset-4 hover:underline sm:hidden">
          {garment.name}
        </Link>
        <PageBreadcrumbs
          className="hidden min-w-0 whitespace-nowrap sm:flex"
          items={[
            { label: 'Home', href: '/home' },
            { label: garment.name, href: `/garment/${garment.id}` },
            { label: 'Sewing guide' },
          ]}
        />
        {children && <div className="ml-auto flex shrink-0 items-center gap-2">{children}</div>}
      </div>
    </div>
  )
}
