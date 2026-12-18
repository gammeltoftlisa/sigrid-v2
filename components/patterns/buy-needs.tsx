'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { Badge } from '@/components/ui/badge'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern, two steps in one dialog. Honest all the way: it asks, it never assumes you need anything,
 * nothing is chosen for you, and saying you have it all is as easy as getting things.
 *
 *   1  Do you have everything you need?              one question, nothing else to read
 *      See what the … takes, and get anything you're missing at Sigrid. If you have it all, go straight on.
 *      [ See what it takes ]  I have everything
 *
 *   2  What it takes                                 everything it takes, in three plain groups:
 *      At Sigrid                                     what Sigrid sells and you don't seem to have: tiles, none
 *      [fabric] [zip] [thread] [needle]              chosen to start; tap to get one (the ink line)
 *      You seem to have these                        what's in Your tools: tiles too, in case you want a new one
 *      [pins] [scissors]
 *      Not sold at Sigrid                            tags, which can't be chosen; none when Sigrid sells it all
 *      (Wadding) (Zip foot)
 *      [ Get 3 at Sigrid ]  I have everything        disabled, and saying so, until something is chosen
 *
 * Saying you already have something happens in the wizard too ("I have this"), one thing at a time.
 */
export function BuyNeedsDialog({
  garment,
  open,
  onOpenChange,
  initialSize,
  onContinue,
  skipLabel = 'I have everything',
}: {
  garment: Garment
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The size the amounts are for */
  initialSize: StandardSize
  /** With the size and what to get, in the order the wizard goes through them */
  onContinue: (size: StandardSize, items: string[]) => void
  /** Going on with none of it: the pattern alone (to the bag), or straight to sewing when it's already yours */
  skipLabel?: string
}) {
  const kit = useKit()
  const all = needItems(garment, initialSize)
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  const [step, setStep] = useState<'ask' | 'choose'>('ask')
  // Nothing starts chosen: what you get is only ever what you tap
  const [wanted, setWanted] = useState<string[]>([])
  // Each step lands on the dialog's body, not on a tile that would look chosen
  const body = useRef<HTMLDivElement>(null)

  // In the order they're listed: materials first, then tools
  const toGet = all.filter((i) => i.sold && wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const tiles = (items: NeedItem[]) =>
    items.map((i) => ({
      id: i.id,
      name: i.name,
      Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i),
      note: i.amount,
    }))
  // Three plain groups, each in the order the pattern lists them (materials, then tools), so nothing moves as you tap
  const atSigrid = all.filter((i) => i.sold && !has(i))
  const owned = all.filter((i) => i.sold && has(i))
  const elsewhere = all.filter((i) => !i.sold && !has(i)).map((i) => i.name)

  const show = () => {
    setStep('choose')
    requestAnimationFrame(() => body.current?.focus())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{step === 'ask' ? 'Do you have everything you need?' : 'What it takes'}</DialogTitle>
          <DialogDescription>
            {step === 'ask'
              ? `See what the ${garment.name} takes, and get anything you’re missing at Sigrid. If you have it all, go straight on.`
              : 'Tap anything you’d like to get at Sigrid. Nothing is added unless you choose it.'}
          </DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-6 overflow-y-auto p-1 outline-none">
          {step === 'choose' && (
            <>
              {atSigrid.length > 0 && (
                <section aria-labelledby="needs-sigrid" className="flex flex-col gap-3">
                  <h3 id="needs-sigrid" className="eyebrow text-muted-foreground">At Sigrid</h3>
                  <ItemTiles label="At Sigrid. Choose what to get" items={tiles(atSigrid)} chosen={wanted} onToggle={toggle} />
                </section>
              )}
              {owned.length > 0 && (
                <section aria-labelledby="needs-owned" className="flex flex-col gap-3">
                  <h3 id="needs-owned" className="eyebrow text-muted-foreground">You seem to have these</h3>
                  <ItemTiles label="You seem to have these. Choose one to get a new one" items={tiles(owned)} chosen={wanted} onToggle={toggle} />
                </section>
              )}
              {elsewhere.length > 0 && (
                <section aria-labelledby="needs-elsewhere" className="flex flex-col gap-3">
                  <h3 id="needs-elsewhere" className="eyebrow text-muted-foreground">Not sold at Sigrid</h3>
                  <ul className="flex flex-wrap gap-2">
                    {elsewhere.map((name) => (
                      <li key={name}>
                        <Badge variant="secondary">{name}</Badge>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          {step === 'ask' ? (
            <>
              <Button size="lg" onClick={show}>
                See what it takes
              </Button>
              <Button size="lg" variant="outline" onClick={() => onContinue(initialSize, [])}>
                {skipLabel}
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" disabled={toGet.length === 0} onClick={() => onContinue(initialSize, toGet)}>
                {toGet.length === 0 ? 'Choose what to get' : `Get ${toGet.length} at Sigrid`}
              </Button>
              <Button size="lg" variant="outline" onClick={() => onContinue(initialSize, [])}>
                {skipLabel}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
