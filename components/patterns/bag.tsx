'use client'

import { usePathname } from 'next/navigation'
import { createContext, useContext, useMemo, useState } from 'react'
import { IconShoppingBag } from '@tabler/icons-react'

import { FabricBagSheet } from '@/components/patterns/fabric-bag'
import { OrderDock } from '@/components/patterns/open-order'
import { FlyTarget, WizardFly, useLanding } from '@/components/shop/wizard-fly'
import { useMounted } from '@/hooks/use-mounted'
import { useBag } from '@/lib/fabric/bag'
import { useOpenOrder } from '@/lib/open-order'
import { usePatternBag } from '@/lib/pattern-bag'
import { cn } from '@/lib/utils'

type BagSheet = { open: boolean; setOpen: (open: boolean) => void }
const BagContext = createContext<BagSheet>({ open: false, setOpen: () => {} })

/** Opens the one bag from anywhere: a toast's "View your bag", a page's own button */
export const useBagSheet = () => useContext(BagContext)

/**
 * The one bag for the whole app: patterns and the shop's things together, paid at the one checkout. Its sheet lives
 * here, once, so every page opens the same bag.
 */
export function BagProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false)
  const items = useBag()
  // A link in the bag leaves it open until the next page is there, so the page under it never shows in between
  const pathname = usePathname()
  const [shownOn, setShownOn] = useState(pathname)
  if (shownOn !== pathname) {
    setShownOn(pathname)
    if (open) setOpen(false)
  }
  const value = useMemo(() => ({ open, setOpen }), [open])
  return (
    <BagContext.Provider value={value}>
      {children}
      <FabricBagSheet items={items} open={open} onOpenChange={setOpen} />
      <BagCorner />
      <OrderDock />
      {/* Photos fly from where they're added to the bag (or, in the wizard, to the thing's row) */}
      <WizardFly />
    </BagContext.Provider>
  )
}

/** What the bag holds, and whether it shows: from the first thing added until it's paid or emptied */
export function useBagCount() {
  const mounted = useMounted()
  const items = useBag()
  const patterns = usePatternBag()
  const { order } = useOpenOrder()
  const count = items.length + patterns.length
  return { count, shown: mounted && count > 0, building: mounted && !!order }
}

/** The number on the bag: a tiny ink mark, as on every app's bag */
export function BagCount({ count, className }: { count: number; className?: string }) {
  if (count === 0) return null
  return (
    <span
      aria-hidden
      className={cn(
        'absolute flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-2xs font-medium text-primary-foreground tabular-nums',
        className,
      )}
    >
      {count}
    </span>
  )
}

/** The bag gives a small bounce as a photo lands in it */
export const useBagPop = () => useLanding().popped === 'bag'

export const bagLabel = (count: number, building: boolean) =>
  `Your bag, ${count} ${count === 1 ? 'thing' : 'things'}${building ? ', an order in progress' : ''}`

export { IconShoppingBag as BagIcon }

/** The bag, top right on every page from the first thing in it: a round glass bubble with the count; photos land here */
function BagCorner() {
  const bag = useBagCount()
  const { open, setOpen } = useBagSheet()
  const pop = useBagPop()
  const pathname = usePathname()
  // Only where you browse and add: Patterns, a pattern's own page and Supplies (not its guide or checkout)
  const pattern = /^\/garment\/[^/]+$/.test(pathname)
  if (!bag.shown || !(pathname.startsWith('/explore') || pathname.startsWith('/fabric') || pattern)) return null
  return (
    <button
      type="button"
      data-bag-corner
      onClick={() => setOpen(true)}
      aria-label={bagLabel(bag.count, bag.building)}
      aria-expanded={open}
      className="glass fixed top-(--rail-inset) right-3 z-40 flex size-12 items-center justify-center rounded-full text-foreground outline-none md:right-(--rail-inset)"
    >
      {/* Photos land here as in the wizard's rows: a small rounded square over the icon, which then bounces */}
      <FlyTarget id="bag" className="items-center justify-center">
        <IconShoppingBag className={cn('m-auto size-5', pop && 'fly-pop')} stroke={1.5} aria-hidden />
      </FlyTarget>
      <BagCount count={bag.count} className="top-0.5 right-0.5" />
    </button>
  )
}
