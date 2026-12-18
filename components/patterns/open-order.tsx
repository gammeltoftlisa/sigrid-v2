'use client'

import Link from 'next/link'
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
export function OpenOrderBody({ onGo, stacked = false }: { onGo?: () => void; /** One under the other, for a narrow place like the bag */ stacked?: boolean }) {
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
