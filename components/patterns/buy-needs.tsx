'use client'

import { useState } from 'react'
import { IconArrowRight, IconReceipt, IconShoppingBag } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { NeedsPicker, useNeeds } from '@/components/patterns/needs-picker'
import { PanelRow } from '@/components/patterns/panel'
import { amp } from '@/lib/amp'
import type { NeedsOrder } from '@/lib/needs-order'
import { formatDay } from '@/lib/orders'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern, one question, then (only if you want) one choice. Baby simple: whoever has it all, or
 * shops elsewhere, is done with one tap. What the pattern needs is already listed on its page.
 *
 *   1  Buy fabric and supplies too?                                 ×
 *      Get them from the Sigrid shop with the Toiletry Bag pattern, and pay for it all at once.
 *      ( Yes, choose what I need      Fabric, lining fabric, zip and more.    › )   its own things, so it fits every pattern
 *      ( No, just the pattern         I have it, or I'll buy it elsewhere.    › )   → checkout
 *
 *   2  Choose what you need                                         ×
 *      Tap what you're missing. Amounts are for size M.
 *      [Fabric 0.3 m] [Lining 0.5 m] [Zip 30 cm] [Pins · You have it] …   only what the shop sells; none chosen
 *      Our shop doesn’t have: wadding, zip foot, printer
 *      Back                                    [ Continue with 3 things ]   → the wizard, then checkout
 */
export function BuyNeedsDialog({
  garment,
  open,
  onOpenChange,
  initialSize,
  onContinue,
  owned = false,
  ordered = null,
}: {
  garment: Garment
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The size the amounts are for */
  initialSize: StandardSize
  /** With the size and what to get, in the order the wizard goes through them; none = the pattern alone */
  onContinue: (size: StandardSize, items: string[]) => void
  /** The pattern is already yours (Before you start, the guide's Details): straight to choosing, and only things are bought */
  owned?: boolean
  /** Things already ordered for this pattern and not sewn yet: said first, with the way to that order */
  ordered?: NeedsOrder | null
}) {
  const [step, setStep] = useState<'ordered' | 'ask' | 'choose'>(owned ? (ordered ? 'ordered' : 'choose') : 'ask')
  // Nothing starts chosen: what you get is only ever what you tap
  const [wanted, setWanted] = useState<string[]>([])
  const { sold } = useNeeds(garment, initialSize, initialSize)

  // In the order they're listed
  const toGet = sold.filter((i) => wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const size = initialSize
  // What Yes leads to, in the pattern's own words: "Fabric, lining fabric, zip and more."
  const names = sold.map((i, n) => (n === 0 ? amp(i.name) : amp(i.name).toLowerCase()))
  const preview = names.length > 3 ? `${names.slice(0, 3).join(', ')} and more.` : `${names.slice(0, -1).join(', ')}${names.length > 1 ? ' and ' : ''}${names.at(-1) ?? ''}.`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={step === 'ask' ? 'sm:max-w-md' : 'dialog-wide flex max-h-[90svh] flex-col gap-4'}>
        {step === 'ordered' && ordered ? (
          <>
            <DialogHeader>
              <DialogTitle>Order again?</DialogTitle>
              <DialogDescription>
                {`You ordered things for the ${garment.name} on ${formatDay(ordered.at)}. Order more if you’re making another, or missed something.`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <PanelRow leading={<Bubble Icon={IconReceipt} />} title="See the order" detail="What’s on its way, and where to." href={`/orders/${ordered.orderId}`} />
              <PanelRow leading={<Bubble Icon={IconShoppingBag} />} title="Order more" detail="Choose what you need again." onClick={() => setStep('choose')} />
            </div>
          </>
        ) : step === 'ask' ? (
          <>
            <DialogHeader>
              <DialogTitle>Buy fabric and supplies too?</DialogTitle>
              <DialogDescription>
                {`Get them from the Sigrid shop with the ${garment.name} pattern, and pay for it all at once.`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex flex-col gap-2">
              <PanelRow
                leading={<Bubble Icon={IconShoppingBag} />}
                title="Yes, choose what I need"
                detail={preview}
                onClick={() => setStep('choose')}
              />
              <PanelRow
                leading={<Bubble Icon={IconArrowRight} />}
                title="No, just the pattern"
                detail="I have it, or I’ll buy it elsewhere."
                onClick={() => onContinue(initialSize, [])}
              />
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>{owned ? 'Get what’s missing' : 'Choose what you need'}</DialogTitle>
              <DialogDescription>
                {owned ? `Tap what you don’t have yet. Amounts are for size ${size}.` : `Tap what you’re missing. Amounts are for size ${size}.`}
              </DialogDescription>
            </DialogHeader>
            <div className="flex min-h-0 flex-col gap-4 overflow-y-auto">
              <NeedsPicker garment={garment} size={initialSize} wanted={wanted} onToggle={toggle} />
            </div>
            <DialogFooter className={owned && !ordered ? undefined : 'sm:justify-between'}>
              {/* Back to the question before, when there was one */}
              {(!owned || ordered) && (
                <Button variant="ghost" onClick={() => setStep(owned ? 'ordered' : 'ask')}>
                  Back
                </Button>
              )}
              <Button size="lg" disabled={!toGet.length} onClick={() => onContinue(initialSize, toGet)}>
                {toGet.length ? `Continue with ${toGet.length} ${toGet.length === 1 ? 'thing' : 'things'}` : 'Continue'}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

/** The icon of a choice, in a round bubble: 32px in a row, a 20px icon */
function Bubble({ Icon }: { Icon: React.ComponentType<{ className?: string }> }) {
  return (
    <span aria-hidden className="icon-bubble size-8">
      <Icon className="size-5" />
    </span>
  )
}
