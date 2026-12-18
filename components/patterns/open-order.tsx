'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { cn } from 'cn'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { Panel } from '@/components/patterns/panel'
import { stepName } from '@/components/shop/get-wizard'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { useMounted } from '@/hooks/use-mounted'
import { getGarmentById } from '@/lib/data'
import { removeFromBag } from '@/lib/fabric/bag'
import { cancelList, restoreList, useOpenOrder } from '@/lib/open-order'
import { sizeLabel } from '@/lib/sizes'
import { getStepHref, isSettled, loadShoppingList, REVIEW } from '@/lib/shopping-list'

/**
 * The order you're in the middle of, so it's easy to find again after leaving the app: the pattern, how far you got,
 * Continue (back to the step you were on) and Cancel. Only there while an order is open; shown on Home and in the bag.
 *
 *   Your order in progress
 *   [photo] Toiletry Bag, Medium
 *           2 of 4 chosen. Next: Zip
 *                                   Cancel order   [ Continue ]
 */
export function OpenOrderPanel() {
  const mounted = useMounted()
  const { order } = useOpenOrder()
  if (!mounted || !order || !getGarmentById(order.garmentId)) return null
  return (
    <Panel glass label="Your order in progress">
      <OpenOrderBody />
    </Panel>
  )
}

/** The order's pattern, how far it got, Cancel and Continue: in its panel on Home, and at the top of the bag */
export function OpenOrderBody({
  onGo,
  stacked = false,
}: {
  onGo?: () => void
  /** One under the other, for a narrow place like the bag */ stacked?: boolean
}) {
  const mounted = useMounted()
  const { order, forget } = useOpenOrder()
  const [asking, setAsking] = useState(false)
  const garment = order ? getGarmentById(order.garmentId) : null
  if (!mounted || !order || !garment) return null

  const list = loadShoppingList(order.garmentId)
  // Chosen or skipped both count as done; checkout waits for the rest
  const chosen = order.items.filter((s) => list && isSettled(list, s)).length
  const next = order.items.find((s) => !list || !isSettled(list, s))
  const where =
    order.step === REVIEW || !next
      ? 'Everything chosen. Next: paying'
      : `${chosen} of ${order.items.length} done. Next: ${stepName(order.garmentId, next)}`

  const cancel = () => {
    // What was chosen for it comes out of the bag; anything else in the bag stays
    for (const id of Object.values(list?.picks ?? {})) removeFromBag(id)
    cancelList(order.garmentId)
    forget()
    setAsking(false)
  }

  return (
    <>
      <div className={cn('flex flex-col gap-3', !stacked && 'sm:flex-row sm:items-center sm:gap-4')}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <GarmentImage
            name={garment.name}
            photoSrc={garment.photo}
            sizes="48px"
            className="relative size-12 shrink-0 overflow-hidden rounded-(--thumb-radius)"
          />
          <span className="flex min-w-0 flex-col gap-1">
            <span className="title-sm truncate">
              {garment.name}, {sizeLabel(order.size, garment)}
            </span>
            <span className="text-xs text-muted-foreground">{where}</span>
          </span>
        </div>
        <div className={cn('flex items-center gap-2 self-end', !stacked && 'sm:self-auto')}>
          <Button variant="ghost" onClick={() => setAsking(true)}>
            Cancel order
          </Button>
          <Button
            variant="outline"
            nativeButton={false}
            onClick={() => {
              restoreList(order)
              onGo?.()
            }}
            render={<Link href={getStepHref(order.garmentId, order.step === REVIEW ? REVIEW : (next ?? order.step))} />}
          >
            Continue
          </Button>
        </div>
      </div>
      <AlertDialog open={asking} onOpenChange={setAsking}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
            <AlertDialogDescription>
              What you chose for the {garment.name} comes out of your bag. Nothing has been paid, and the pattern stays where it is.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={cancel}>
              Cancel order
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

/**
 * The order in progress as a small card, bottom centre on every page but the wizard's own: the pattern, how far it
 * got and Continue, so it's always one tap back. Cancel is in the bag.
 *
 *   [photo] Toiletry Bag, Medium          [ Continue ]
 *           2 of 4 done. Next: Zip
 */
export function OrderDock() {
  const mounted = useMounted()
  const { order } = useOpenOrder()
  const pathname = usePathname()
  const garment = order ? getGarmentById(order.garmentId) : null
  // In the wizard itself (its steps, or a product opened from it) the panel already says all this
  const inWizard = pathname.endsWith('/get') || (mounted && new URLSearchParams(window.location.search).has('for'))
  if (!mounted || !order || !garment || inWizard || pathname.startsWith('/checkout') || pathname.startsWith('/orders/')) return null
  const list = loadShoppingList(order.garmentId)
  const done = order.items.filter((s) => list && isSettled(list, s)).length
  const next = order.items.find((s) => !list || !isSettled(list, s))
  return (
    <aside
      aria-label="Your order in progress"
      data-order-dock
      className="glass fixed inset-x-3 bottom-dock z-30 mx-auto flex max-w-sm items-center gap-3 rounded-(--radius) p-2"
    >
      <GarmentImage
        name={garment.name}
        photoSrc={garment.photo}
        sizes="40px"
        className="relative size-10 shrink-0 overflow-hidden rounded-(--thumb-radius)"
      />
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate text-sm font-medium">
          {garment.name}, {sizeLabel(order.size, garment)}
        </span>
        <span className="truncate text-xs text-muted-foreground">
          {next ? `${done} of ${order.items.length} done. Next: ${stepName(order.garmentId, next)}` : 'Everything chosen. Next: paying'}
        </span>
      </span>
      <Button
        size="sm"
        nativeButton={false}
        onClick={() => restoreList(order)}
        render={<Link href={getStepHref(order.garmentId, order.step === REVIEW || !next ? REVIEW : next)} />}
      >
        Continue
      </Button>
    </aside>
  )
}
