'use client'

import { use, useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from 'cn'
import { IconAdjustmentsHorizontal, IconZoomQuestion } from '@tabler/icons-react'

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
import { ProductRow, ProductRows } from '@/components/patterns/product-row'
import { ShopLayout } from '@/components/shop/shop-layout'
import { CategoryRow } from '@/components/shop/category-row'
import { CategoryBubble } from '@/components/patterns/category-bubble'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { PatternBagToggle } from '@/components/patterns/pattern-bag-toggle'
import { paymentsEnabled } from '@/lib/payments'
import { catalogGarments, creators, getGuideOutline, getPatternsByCreator } from '@/lib/data'
import { listPublishedGarments } from '@/lib/published'
import { exploreHref, kindBySlug, kindOf, patternKinds, subOf } from '@/lib/pattern-types'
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
 * Everything there is to discover, laid out like a clothes shop: one bar that stays at the top with the switch between
 * patterns and makers, the search and the level; under it a bubble for each kind of garment (Tops, Blouses, Skirts,
 * Trousers…). On the way in, a row per kind with Show all, like the shop's front; inside a kind, all its patterns. On phones the level opens in a sheet from a Filters button.
 */
export default function ExplorePage({ searchParams }: { searchParams: Promise<{ view?: string; type?: string; sub?: string }> }) {
  const params = use(searchParams)
  const router = useRouter()
  // In the link, so coming back from a maker lands on Makers again
  const view: View = params.view === 'makers' ? 'Makers' : 'Patterns'
  const setView = (next: View) => router.replace(next === 'Makers' ? '/explore?view=makers' : '/explore', { scroll: false })
  // Where you are, like the shop: Explore → a kind (Tops) → a kind inside it (Tank tops). In the link, so back and sharing work
  const kind = view === 'Patterns' ? kindBySlug(params.type) : undefined
  const sub = kind?.subs?.find((x) => x.slug === params.sub)

  // What's typed drives the suggestions; what's searched (Enter, or See all) drives the grid
  const [search, setSearch] = useState('')
  const [applied, setApplied] = useState('')
  const [level, setLevel] = useState<Difficulty | 'All'>('All')
  // Patterns you have aren't offered again; while that's unknown, nothing is offered
  const purchases = usePurchases()
  const owned = purchases.garmentIds
  const canOffer = paymentsEnabled && !purchases.loading && !purchases.failed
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
  // Only the kinds there are patterns for get a bubble
  const kinds = patternKinds.filter((k) => everything.some((g) => kindOf(g).slug === k.slug))
  // Inside a kind, the kinds inside it that have patterns
  const subs = kind?.subs?.filter((x) => everything.some((g) => kindOf(g).slug === kind.slug && subOf(g)?.slug === x.slug)) ?? []
  const patterns = everything.filter((g) => {
    if (kind && kindOf(g).slug !== kind.slug) return false
    if (sub && subOf(g)?.slug !== sub.slug) return false
    if (level !== 'All' && g.difficulty !== level) return false
    const maker = makerOf(g)
    return has(g.name, maker?.handle, maker?.name, kindOf(g).name, g.difficulty)
  })
  const makers = creators.filter((c) => has(c.name, c.handle, c.bio))
  // The way in, like the shop's front: no kind chosen and nothing searched shows a row per kind (Tops, Blouses,
  // Skirts…), each with Show all. Choosing a kind, or searching, shows everything in a grid
  const front = view === 'Patterns' && !kind && !query
  // The way in never filters (no level here), so the rows show every pattern of each kind
  const rows = kinds.map((k) => ({ kind: k, items: everything.filter((g) => kindOf(g).slug === k.slug) })).filter((r) => r.items.length > 0)

  // As you type: the patterns and makers that match, whatever the filters, each opening its own page
  const typed = matcher(search)
  const suggestions: SuggestionGroup[] = search.trim()
    ? [
        {
          label: 'Patterns',
          items: everything
            .filter((g) => typed(g.name, makerOf(g)?.handle, makerOf(g)?.name, kindOf(g).name, g.difficulty))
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

  const filtering = !!query || level !== 'All'
  const clearFilters = () => {
    setSearch('')
    setApplied('')
    setLevel('All')
  }

  const [filtersOpen, setFiltersOpen] = useState(false)
  const chosen = level !== 'All' ? 1 : 0

  const otherView: View = view === 'Patterns' ? 'Makers' : 'Patterns'
  const otherCount = view === 'Patterns' ? makers.length : patterns.length

  // The bubbles under the bar, exactly like the shop's. On the way in: one per kind of garment, none chosen (there is
  // no "All patterns": the way in is already everything). Inside a kind: "All tops" and the kinds inside it, with the
  // breadcrumbs above as the way back up
  const kindBubbles = (
    <CategoryRow label={kind ? kind.name : 'Kinds of garment'}>
      {kind ? (
        <>
          <CategoryBubble href={exploreHref(kind)} active={!sub} icon={kind.icon}>All {kind.name.toLowerCase()}</CategoryBubble>
          {subs.map((x) => (
            <CategoryBubble key={x.slug} href={exploreHref(kind, x)} active={x.slug === sub?.slug} icon={x.icon}>{x.name}</CategoryBubble>
          ))}
        </>
      ) : (
        kinds.map((k) => (
          <CategoryBubble key={k.slug} href={exploreHref(k)} icon={k.icon}>{k.name}</CategoryBubble>
        ))
      )}
    </CategoryRow>
  )
  const breadcrumbs = kind
    ? [{ label: 'Patterns', href: '/explore' }, ...(sub ? [{ label: kind.name, href: exploreHref(kind) }, { label: sub.name }] : [{ label: kind.name }])]
    : query
      ? [{ label: 'Patterns', href: '/explore' }, { label: `“${query}”` }]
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
      // Only what can be bought: not your own, not one you have, not one without its guide yet
      action={canOffer && hasGuide(g) && !g.published && !owned.includes(g.id) ? <PatternBagToggle garmentId={g.id} name={g.name} /> : undefined}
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
      title={sub?.name ?? kind?.name ?? 'Patterns'}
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
        // Like the shop, nothing narrows the way in: the level comes once you're in a kind or a search
        view === 'Patterns' && !front && (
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
        <div className={cn('flex flex-wrap items-center gap-2', !filtering && 'md:hidden')}>
          <div className="md:hidden">{viewSwitch}</div>
          {filtering && (
            <Button variant="ghost" size="sm" className="ml-auto" onClick={clearFilters}>
              Clear search and filters
            </Button>
          )}
        </div>
        {view === 'Patterns' && kindBubbles}
        </>
      }
    >
      <div className="flex flex-col gap-3">
        <KeepHeight>
          {!front && (view === 'Patterns' ? patterns.length : makers.length) === 0 ? (
            <Empty className="border">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <IconZoomQuestion />
                </EmptyMedia>
                <EmptyTitle>No {view.toLowerCase()} match</EmptyTitle>
                <EmptyDescription>Try a different word, or clear what you’ve chosen.</EmptyDescription>
              </EmptyHeader>
              <EmptyContent className="flex-row justify-center">
                {otherCount > 0 && <Button onClick={() => setView(otherView)}>See {otherCount} {otherView.toLowerCase()}</Button>}
                <Button variant="outline" onClick={clearFilters}>Clear</Button>
              </EmptyContent>
            </Empty>
          ) : front ? (
            <ProductRows>
              {rows.map(({ kind: k, items }) => (
                <ProductRow key={k.slug} id={`explore-${k.slug}`} title={k.name} href={exploreHref(k)} count={items.length} noun={items.length === 1 ? 'pattern' : 'patterns'}>
                  {items.slice(0, 12).map(card)}
                </ProductRow>
              ))}
            </ProductRows>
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
            <Button className="flex-1" onClick={() => setFiltersOpen(false)}>Show {patterns.length} {patterns.length === 1 ? 'pattern' : 'patterns'}</Button>
            <Button variant="outline" className="flex-1" disabled={chosen === 0} onClick={() => setLevel('All')}>Clear</Button>
          </>
        }
      >
        <div className="container-body flex flex-col gap-2">
          {levelSelect('w-full')}
        </div>
      </PanelSheet>
    </ShopLayout>
  )
}
