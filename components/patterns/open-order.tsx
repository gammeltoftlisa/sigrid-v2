'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { IconX } from '@tabler/icons-react'
import { cn } from 'cn'
import { toast } from 'sonner'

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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useMounted } from '@/hooks/use-mounted'
import { getGarmentById } from '@/lib/data'
import { removeFromBag } from '@/lib/fabric/bag'
import { cancelList, restoreList, useOpenOrder, type OpenOrder } from '@/lib/open-order'
import { sizeLabel } from '@/lib/sizes'
import { getStepHref, isSettled, loadShoppingList, REVIEW } from '@/lib/shopping-list'

/**
 * The order you're in the middle of, so it's easy to find again after leaving the app: the pattern, how far you got,
 * Continue (back to the step you were on) and Cancel. Only there while an order is open; shown on Home and in the bag.
 *
 *   Your order in progress
 *   [photo] Toiletry Bag, Medium
 *           2 of 4 chosen. Next: Zip
 *           [ Continue ]  Cancel order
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
  const { order } = useOpenOrder()
  const [asking, setAsking] = useState(false)
  const garment = order ? getGarmentById(order.garmentId) : null
  if (!mounted || !order || !garment) return null

  const list = loadShoppingList(order.garmentId)
  // Chosen or skipped both count as done; checkout waits for the rest
  const chosen = order.items.filter((s) => list && isSettled(list, s)).length
  const next = order.items.find((s) => !list || !isSettled(list, s))
  const where =
    order.step === REVIEW || !next
      ? 'Ready to pay'
      : `${chosen} of ${order.items.length} done. Next: ${stepName(order.garmentId, next)}`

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
        <div className="flex items-center gap-2">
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
          <Button variant="ghost" onClick={() => setAsking(true)}>
            Cancel order
          </Button>
        </div>
      </div>
      <CancelOrderDialog order={order} open={asking} onOpenChange={setAsking} />
    </>
  )
}

/** Asks before an order is cancelled, then cancels it: the same from the card, the bag and Home */
function CancelOrderDialog({
  order,
  open,
  onOpenChange,
}: {
  order: OpenOrder
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { forget } = useOpenOrder()
  const [busy, setBusy] = useState(false)

  const cancel = async () => {
    setBusy(true)
    const picks = Object.values(loadShoppingList(order.garmentId)?.picks ?? {})
    const done = await forget()
    setBusy(false)
    onOpenChange(false)
    if (!done) {
      toast.error('We couldn’t cancel your order, probably because of the connection. Nothing changed.', {
        action: { label: 'Try again', onClick: () => void cancel() },
      })
      return
    }
    // What was chosen for it comes out of the bag; anything else in the bag stays
    for (const id of picks) removeFromBag(id)
    cancelList(order.garmentId)
    toast('Your order is cancelled.')
  }

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
          <AlertDialogDescription>
            What you chose for the {getGarmentById(order.garmentId)?.name} comes out of your bag. Nothing has been paid, and the pattern
            stays where it is.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogAction variant="destructive" disabled={busy} onClick={() => void cancel()}>
            Cancel order
          </AlertDialogAction>
          <AlertDialogCancel>Keep it</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

/**
 * The order in progress as a small card, bottom centre on every page but the wizard's own: the pattern, how far it
 * got, Continue, so it's always one tap back, and × to cancel it (asks first).
 *
 *   [photo] Toiletry Bag, Medium          [ Continue ] ×
 *           2 of 4 done. Next: Zip
 */
export function OrderDock() {
  const mounted = useMounted()
  const { order } = useOpenOrder()
  const [asking, setAsking] = useState(false)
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
      className="glass fixed inset-x-3 bottom-dock z-30 mx-auto flex max-w-md items-center gap-3 rounded-(--radius) p-2"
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
          {next ? `${done} of ${order.items.length} done. Next: ${stepName(order.garmentId, next)}` : 'Ready to pay'}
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
      <Tooltip>
        <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Cancel order" onClick={() => setAsking(true)} />}>
          <IconX aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Cancel order</TooltipContent>
      </Tooltip>
      <CancelOrderDialog order={order} open={asking} onOpenChange={setAsking} />
    </aside>
  )
}
