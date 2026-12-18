'use client'

import { useState } from 'react'
import { IconArrowRight, IconShoppingBag } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { PanelRow } from '@/components/patterns/panel'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { amp } from '@/lib/amp'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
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
}: {
  garment: Garment
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The size the amounts are for */
  initialSize: StandardSize
  /** With the size and what to get, in the order the wizard goes through them; none = the pattern alone */
  onContinue: (size: StandardSize, items: string[]) => void
  /** The pattern is already yours, so "no" starts sewing */
  owned?: boolean
}) {
  const [step, setStep] = useState<'ask' | 'choose'>('ask')
  const kit = useKit()
  const all = needItems(garment, initialSize)
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  // Nothing starts chosen: what you get is only ever what you tap
  const [wanted, setWanted] = useState<string[]>([])

  // What the shop sells, what you don't have first; then, in words, what it doesn't
  const sold = [...all.filter((i) => i.sold && !has(i)), ...all.filter((i) => i.sold && has(i))]
  const elsewhere = all.filter((i) => !i.sold).map((i, n) => (n === 0 ? amp(i.name) : amp(i.name).toLowerCase()))

  // In the order they're listed
  const toGet = sold.filter((i) => wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const size = garment.sizeNames?.[initialSize] ?? initialSize
  // What Yes leads to, in the pattern's own words: "Fabric, lining fabric, zip and more."
  const names = sold.map((i, n) => (n === 0 ? amp(i.name) : amp(i.name).toLowerCase()))
  const preview = names.length > 3 ? `${names.slice(0, 3).join(', ')} and more.` : `${names.slice(0, -1).join(', ')}${names.length > 1 ? ' and ' : ''}${names.at(-1) ?? ''}.`

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={step === 'ask' ? 'sm:max-w-md' : 'dialog-wide flex max-h-[90svh] flex-col gap-4'}>
        {step === 'ask' ? (
          <>
            <DialogHeader>
              <DialogTitle>Buy fabric and supplies too?</DialogTitle>
              <DialogDescription>
                {owned ? `Get them from the Sigrid shop for your ${garment.name}.` : `Get them from the Sigrid shop with the ${garment.name} pattern, and pay for it all at once.`}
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
                title={owned ? 'No, start sewing' : 'No, just the pattern'}
                detail="I have it, or I’ll buy it elsewhere."
                onClick={() => onContinue(initialSize, [])}
              />
            </div>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>Choose what you need</DialogTitle>
              <DialogDescription>Tap what you’re missing. Amounts are for size {size}.</DialogDescription>
            </DialogHeader>
            <div className="flex min-h-0 flex-col gap-4 overflow-y-auto">
              <ItemTiles
                label="From the Sigrid shop"
                items={sold.map((i) => ({ id: i.id, name: amp(i.name), Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i), note: has(i) ? 'You have it' : i.amount }))}
                chosen={wanted}
                onToggle={toggle}
              />
              {elsewhere.length > 0 && <p className="text-sm text-muted-foreground">Our shop doesn’t have: {elsewhere.join(', ')}</p>}
            </div>
            <DialogFooter className="sm:justify-between">
              <Button variant="ghost" onClick={() => setStep('ask')}>
                Back
              </Button>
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
