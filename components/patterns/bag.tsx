'use client'

import { createContext, useContext, useMemo, useState } from 'react'
import { IconShoppingBag } from '@tabler/icons-react'

import { FabricBagSheet } from '@/components/patterns/fabric-bag'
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
  const value = useMemo(() => ({ open, setOpen }), [open])
  return (
    <BagContext.Provider value={value}>
      {children}
      <FabricBagSheet items={items} open={open} onOpenChange={setOpen} />
    </BagContext.Provider>
  )
}

/**
 * What the bag holds, and whether it shows in the navigation: from the first thing added, or while an order is being
 * put together in the wizard, until it's paid or emptied
 */
export function useBagCount() {
  const mounted = useMounted()
  const items = useBag()
  const patterns = usePatternBag()
  const { order } = useOpenOrder()
  const count = items.length + patterns.length
  return { count, shown: mounted && (count > 0 || !!order), building: mounted && !!order }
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

export const bagLabel = (count: number, building: boolean) =>
  `Your bag, ${count} ${count === 1 ? 'thing' : 'things'}${building ? ', an order in progress' : ''}`

export { IconShoppingBag as BagIcon }
