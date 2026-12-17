'use client'

import Link from 'next/link'
import { IconBooks, IconChevronRight, IconNeedleThread, IconShoppingBag } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { GarmentCard } from '@/components/patterns/garment-card'
import { HomeDashboard } from '@/components/patterns/home-dashboard'
import { HomeHero } from '@/components/patterns/home-hero'
import { OpenOrderPanel } from '@/components/patterns/open-order'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel, PanelRow } from '@/components/patterns/panel'
import { PageSection } from '@/components/patterns/page-section'
import { ProductGrid } from '@/components/patterns/product-grid'
import { SewingDashboard } from '@/components/patterns/sewing-dashboard'
import { useExperience } from '@/hooks/use-experience'
import { useMounted } from '@/hooks/use-mounted'
import { loadActivity } from '@/lib/activity'
import { catalogGarments, easiestPatterns } from '@/lib/data'
import { useBag } from '@/lib/fabric/bag'
import { listProjects } from '@/lib/project-summary'

const allPatterns = (
  <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/explore" />}>
    All patterns
    <IconChevronRight data-icon="inline-end" />
  </Button>
)

/**
 * Home is what you're sewing and how it's going, the same shape for everyone: what's on the table, what you've
 * finished, this week, your bag, and patterns to start next. Nothing is hidden for being empty: a new sewer sees the
 * same containers at zero, kept short, under a welcome with one way in (Explore all patterns).
 */
export default function HomePage() {
  // Projects are saved in this browser, so they're only known after mount
  const mounted = useMounted()
  const bag = useBag()
  const { level } = useExperience()

  if (!mounted) {
    return (
      <PageContainer>
        <PageHeader title="Your sewing" />
      </PageContainer>
    )
  }

  const projects = listProjects()
  const activity = loadActivity()
  const active = projects.filter((p) => !p.finished)
  const finished = projects.filter((p) => p.finished)
  const isNew = projects.length === 0
  // What can be sewn today first, easiest first; then the rest, marked Coming soon, so the row is never thin
  // Your level first, if you've said it on You; nothing is hidden either way
  const startable = easiestPatterns(50).sort((a, b) => Number(b.difficulty === level) - Number(a.difficulty === level))
  const ideas = [...startable, ...catalogGarments.filter((g) => !startable.includes(g))]
    .filter((g) => !projects.some((p) => p.garment.id === g.id))
    .slice(0, 5)
  const canStart = (id: string) => startable.some((g) => g.id === id)

  return (
    <PageContainer>
      {isNew ? <HomeHero photos={ideas.slice(0, 3)} /> : <PageHeader title="Your sewing" />}

      <div className="grid-12">
        <div className="col-main flex flex-col gap-(--grid-gutter)">
          <OpenOrderPanel />
          {active.length > 0 ? (
            <HomeDashboard projects={active} />
          ) : (
            <ProductGrid label="In progress" separate={false}>
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconNeedleThread /></EmptyMedia>
                  <EmptyTitle>{isNew ? 'Nothing started yet' : 'Everything’s finished'}</EmptyTitle>
                  <EmptyDescription>Your next step shows here.</EmptyDescription>
                </EmptyHeader>
                {/* A new sewer already has the way in, in the welcome above */}
                {!isNew && (
                  <EmptyContent>
                    <Button nativeButton={false} render={<Link href="/explore" />}>
                      Explore all patterns
                    </Button>
                  </EmptyContent>
                )}
              </Empty>
            </ProductGrid>
          )}

          <ProductGrid label="Finished" separate={finished.length > 0}>
            {finished.length > 0 ? (
              <div className="tiles">
                {finished.map(({ garment }) => (
                  <GarmentCard key={garment.id} href={`/garment/${garment.id}`} name={garment.name} difficulty={garment.difficulty} photoSrc={garment.photo} photos={garment.photos} tag="Finished" />
                ))}
              </div>
            ) : (
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon"><IconBooks /></EmptyMedia>
                  <EmptyTitle>Nothing finished yet</EmptyTitle>
                </EmptyHeader>
              </Empty>
            )}
          </ProductGrid>
        </div>

        <div className="col-side flex flex-col gap-(--grid-gutter)">
          <SewingDashboard activity={activity} projects={projects} />
          <Panel label="Your bag">
            <PanelRow
              href="/fabric"
              leading={<span className="icon-bubble size-8"><IconShoppingBag className="size-4" aria-hidden /></span>}
              title={bag.length > 0 ? `${bag.length} ${bag.length === 1 ? 'thing' : 'things'} to buy` : 'Your bag is empty'}
            />
          </Panel>
        </div>
      </div>

      <PageSection title={isNew ? 'Good places to start' : 'Sew something new'} action={isNew ? undefined : allPatterns}>
        <ProductGrid>
          <div className="tiles">
            {ideas.map((g) => (
              <GarmentCard key={g.id} href={`/garment/${g.id}`} name={g.name} difficulty={g.difficulty} time={g.estimatedTime} price={g.price} photoSrc={g.photo} photos={g.photos} tag={canStart(g.id) ? undefined : 'Coming soon'} />
            ))}
          </div>
        </ProductGrid>
      </PageSection>
    </PageContainer>
  )
}
