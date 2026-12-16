'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { cn } from 'cn'
import { IconAdjustmentsHorizontal, IconArrowRight, IconZoomQuestion } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CategoryTabs } from '@/components/patterns/category-tabs'
import { CreatorAvatar } from '@/components/patterns/creator-avatar'
import { GarmentImage } from '@/components/garment/GarmentImage'
import { SearchSuggest, type SuggestionGroup } from '@/components/patterns/search-suggest'
import { GarmentCard } from '@/components/patterns/garment-card'
import { KeepHeight } from '@/components/patterns/keep-height'
import { MakerCard } from '@/components/patterns/maker-card'
import { PanelSheet } from '@/components/patterns/panel-sheet'
import { ProductGrid } from '@/components/patterns/product-grid'
import { ShopLayout } from '@/components/shop/shop-layout'
import { CategoryRow } from '@/components/shop/category-row'
import { CategoryBubble } from '@/components/patterns/category-bubble'
import { useMounted } from '@/hooks/use-mounted'
import { catalogGarments, creators, getGuideOutline, getPatternsByCreator } from '@/lib/data'
import { listPublishedGarments } from '@/lib/published'
import { exploreHref, patternTypes, subOf, typeBySlug } from '@/lib/pattern-types'
import type { Difficulty, Garment } from '@/lib/types'

const views = ['Patterns', 'Makers'] as const
type View = (typeof views)[number]

const levels: { value: Difficulty | 'All'; label: string }[] = [
  { value: 'All', label: 'All levels' },
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
]

const makerOf = (garment: Garment) => creators.find((c) => c.id === garment.creatorId)

/**
 * Everything there is to discover, laid out like the Shop: one bar that stays at the top with the switch between
 * patterns and makers, the search and the dropdowns. On phones the dropdowns open in a sheet from a Filters button,
 * and the switch sits just under the bar.
 */
export default function ExplorePage({ searchParams }: { searchParams: Promise<{ view?: string; type?: string; sub?: string }> }) {
  const params = use(searchParams)
  const router = useRouter()
  // In the link, so coming back from a maker lands on Makers again
  const view: View = params.view === 'makers' ? 'Makers' : 'Patterns'
  const setView = (next: View) => router.replace(next === 'Makers' ? '/explore?view=makers' : '/explore', { scroll: false })
  // Where you are, like the shop: Explore → a type (Tops) → a kind (Short sleeves). Each is its own page
  const type = view === 'Patterns' ? typeBySlug(params.type) : undefined
  const sub = type?.subs.find((x) => x.slug === params.sub)

  // What's typed drives the suggestions; what's searched (Enter, or See all) drives the grid
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [level, setLevel] = useState<Difficulty | 'All'>('All')
  const matcher = (q: string) => {
    const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean)
    return (...texts: (string | undefined)[]) => {
      const hay = texts.filter(Boolean).join(' ').toLowerCase()
      return words.every((w) => hay.includes(w))
    }
  }
  const has = matcher(applied)
  const query = applied.trim()

  // Patterns published from the studio on this device sit first, as "Your pattern"
  const mounted = useMounted()
  const yours = mounted ? listPublishedGarments() : []
  const hasGuide = (g: Garment) => !!getGuideOutline(g.id)?.steps.length
  // What can be sewn today comes first
  const everything = [...yours, ...catalogGarments.filter(hasGuide), ...catalogGarments.filter((g) => !hasGuide(g))]
  const types = patternTypes.filter((t) => everything.some((g) => g.category === t.category))
  const ofType = type ? everything.filter((g) => g.category === type.category) : everything
  // The kinds inside the type you're in that have at least one pattern
  const subs = type ? type.subs.filter((x) => ofType.some((g) => subOf(g)?.slug === x.slug)) : []

  // The way in: one row per type and no filters, like the shop's own front page. Filters come once you're in a type or a search
  const canFilter = !!type || !!query
  const front = view === 'Patterns' && !canFilter
  const patterns = ofType.filter((g) => {
    if (sub && subOf(g)?.slug !== sub.slug) return false
    if (canFilter && level !== 'All' && g.difficulty !== level) return false
    const maker = makerOf(g)
    return has(g.name, maker?.handle, maker?.name, g.category, g.difficulty)
  })
  const makers = creators.filter((c) => has(c.name, c.handle, c.bio))

  // As you type: the patterns and makers that match, whatever the filters, each opening its own page
  const typed = matcher(search)
  const suggestions: SuggestionGroup[] = search.trim()
    ? [
        {
          label: 'Patterns',
          items: everything
            .filter((g) => typed(g.name, makerOf(g)?.handle, makerOf(g)?.name, g.category, g.difficulty))
            .slice(0, 5)
            .map((g) => ({
              id: g.id,
              title: g.name,
              detail: [g.published ? 'Your pattern' : (makerOf(g)?.handle ?? 'Sigrid'), g.difficulty, `€${g.price}`].join(' · '),
              media: <GarmentImage name={g.name} photoSrc={g.photo} sizes="40px" className="size-full" />,
              href: `/garment/${g.id}`,
            })),
        },
        {
          label: 'Makers',
          items: creators
            .filter((c) => typed(c.name, c.handle, c.bio))
            .slice(0, 3)
            .map((c) => {
              const count = getPatternsByCreator(c.id).length
              return {
                id: c.id,
                title: c.name,
                detail: `${c.handle} · ${count} ${count === 1 ? 'pattern' : 'patterns'}`,
                media: <CreatorAvatar creator={c} className="size-full" />,
                href: `/creator/${c.id}`,
              }
            }),
        },
      ]
    : []

  const filtering = !!query || (canFilter && level !== 'All')
  const clearFilters = () => {
    setSearch('')
    setApplied('')
    setLevel('All')
  }

  const [filtersOpen, setFiltersOpen] = useState(false)
  const chosen = level !== 'All' ? 1 : 0

  const otherView: View = view === 'Patterns' ? 'Makers' : 'Patterns'
  const otherCount = view === 'Patterns' ? makers.length : patterns.length

  // The bubbles under the bar, exactly like the shop's: the types on the way in; inside a type, "All tops" and its kinds
  const typeBubbles = (
    <CategoryRow label="Types">
      {type ? (
        <>
          <CategoryBubble href={exploreHref(type)} active={!sub} icon={type.icon}>All {type.category.toLowerCase()}</CategoryBubble>
          {subs.map((x) => (
            <CategoryBubble key={x.slug} href={exploreHref(type, x)} active={x.slug === sub?.slug} icon={x.icon}>{x.name}</CategoryBubble>
          ))}
        </>
      ) : (
        types.map((t) => (
          <CategoryBubble key={t.slug} href={exploreHref(t)} icon={t.icon}>{t.category}</CategoryBubble>
        ))
      )}
    </CategoryRow>
  )
  const breadcrumbs = type
    ? [{ label: 'Explore', href: '/explore' }, ...(sub ? [{ label: type.category, href: exploreHref(type) }, { label: sub.name }] : [{ label: type.category }])]
    : query
      ? [{ label: 'Explore', href: '/explore' }, { label: `“${query}”` }]
      : undefined
  const card = (g: Garment) => (
    <GarmentCard
      key={g.id}
      href={`/garment/${g.id}`}
      name={g.name}
      difficulty={g.difficulty}
      byline={g.published ? 'Your pattern' : (makerOf(g)?.handle ?? 'Sigrid')}
      price={g.price}
      photoSrc={g.photo}
      photos={g.photos}
      tag={hasGuide(g) ? undefined : 'Coming soon'}
    />
  )
  const levelSelect = (className?: string) => (
    <Select items={levels} value={level} onValueChange={(v) => setLevel(v as Difficulty | 'All')}>
      <SelectTrigger aria-label="Level" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {levels.map((o) => (
          <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
  const viewSwitch = <CategoryTabs label="What to explore" options={views} value={view} onValueChange={setView} />

  return (
    <ShopLayout
      title={sub?.name ?? type?.category ?? 'Explore'}
      breadcrumbs={breadcrumbs}
      lead={<div className="hidden shrink-0 md:block">{viewSwitch}</div>}
      search={
        <SearchSuggest
          label="Search patterns and makers"
          placeholder="Search patterns and makers"
          value={search}
          onValueChange={setSearch}
          onSubmit={setApplied}
          groups={view === 'Patterns' ? suggestions : [...suggestions].reverse()}
        />
      }
      actions={
        view === 'Patterns' && canFilter && (
          <>
            <div className="hidden items-center gap-2 md:flex">
              {levelSelect('w-40')}
            </div>
            <Button variant="outline" className="md:hidden" aria-label={chosen > 0 ? `Filters, ${chosen} chosen` : 'Filters'} onClick={() => setFiltersOpen(true)}>
              <IconAdjustmentsHorizontal data-icon="inline-start" />
              {chosen > 0 ? <span className="tabular-nums">{chosen}</span> : <span className="max-sm:sr-only">Filters</span>}
            </Button>
          </>
        )
      }
      nav={
        <>
        <div className={cn('flex flex-wrap items-center gap-2', !filtering && 'md:hidden', type && !filtering && 'hidden')}>
          {!type && <div className="md:hidden">{viewSwitch}</div>}
          {filtering && (
            <Button variant="ghost" size="sm" className="ml-auto" onClick={clearFilters}>
              Clear search and filters
            </Button>
          )}
        </div>
        {view === 'Patterns' && typeBubbles}
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <KeepHeight>
          {front ? (
            <div className="flex flex-col gap-8">
              {types.map((t) => {
                const row = everything.filter((g) => g.category === t.category)
                return (
                  <section key={t.slug} aria-labelledby={`explore-row-${t.slug}`} className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-4 px-1">
                      <h2 id={`explore-row-${t.slug}`} className="page-section-title">{t.category}</h2>
                      <Button variant="ghost" size="sm" nativeButton={false} className="shrink-0" render={<Link href={exploreHref(t)} scroll={false} aria-label={`Show all ${t.category.toLowerCase()}, ${row.length} patterns`} />}>
                        Show all
                        <IconArrowRight data-icon="inline-end" aria-hidden />
                      </Button>
                    </div>
                    <ProductGrid>
                      <CategoryRow label={t.category} products>
                        {row.slice(0, 12).map(card)}
                      </CategoryRow>
                    </ProductGrid>
                  </section>
                )
              })}
            </div>
          ) : (view === 'Patterns' ? patterns.length : makers.length) === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconZoomQuestion />
                </EmptyMedia>
                <EmptyTitle>No {view.toLowerCase()} match</EmptyTitle>
                <EmptyDescription>Try a different word, or clear what you’ve chosen.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center">
                <Button variant="outline" onClick={clearFilters}>Clear</Button>
                {otherCount > 0 && <Button onClick={() => setView(otherView)}>See {otherCount} {otherView.toLowerCase()}</Button>}
              </EmptyContent>
            </Empty>
          ) : view === 'Patterns' ? (
            <ProductGrid>
              <div className="tiles">
                {patterns.map(card)}
              </div>
            </ProductGrid>
          ) : (
            <ProductGrid>
              <div className="maker-rows">
                {makers.map((c) => (
                  <MakerCard key={c.id} creator={c} patterns={getPatternsByCreator(c.id)} />
                ))}
              </div>
            </ProductGrid>
          )}
        </KeepHeight>
      </div>

      <PanelSheet
        open={filtersOpen}
        onOpenChange={setFiltersOpen}
        title="Filters"
        footer={
          <>
            <Button variant="outline" className="flex-1" disabled={chosen === 0} onClick={() => setLevel('All')}>Clear</Button>
            <Button className="flex-1" onClick={() => setFiltersOpen(false)}>Show {patterns.length} {patterns.length === 1 ? 'pattern' : 'patterns'}</Button>
          </>
        }
      >
        <div className="flex flex-col gap-2 px-4 pb-4">
          {levelSelect('w-full')}
        </div>
      </PanelSheet>
    </ShopLayout>
  )
}
