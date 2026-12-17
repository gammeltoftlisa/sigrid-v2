'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { setInKit, useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before sewing a pattern: everything it takes, sorted by where it stands, in three parts that say so plainly.
 *
 *   What you need                                   the dialog title (title-sm, Fraunces)
 *   For Toiletry Bag in Medium. Choose what to get   what it's for, and the one thing to do
 *
 *   YOU HAVE THESE                                   each part a small label (eyebrow): the tools in Your tools, on (✓).
 *   [✓ machine] [✓ pins]                             ItemTiles: the picture over the name; tap one you don't have
 *   Get these at Sigrid                              the rest the shop carries: tap the ones you want
 *   [ fabric ] [ zip ] [ thread ]                    tiles you tap to choose: white with a check once chosen
 *   Not sold at Sigrid                               the rest, to get elsewhere
 *   [ wadding ] [ zip foot ]                         the same tiles, the names in grey: nothing to do
 *                         Skip the shop   [ Get 2 at Sigrid ]
 *
 * Nothing is chosen to start. What you say about your tools is saved in Your tools for the next pattern.
 */
export function BuyNeedsDialog({
  garment,
  open,
  onOpenChange,
  initialSize,
  onContinue,
}: {
  garment: Garment
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The size the amounts are for */
  initialSize: StandardSize
  /** With the size and what to get, in the order the wizard goes through them */
  onContinue: (size: StandardSize, items: string[]) => void
}) {
  const kit = useKit()
  const all = needItems(garment, initialSize)
  const tools = all.filter((i) => i.tool)
  // What you have: the tools in Your tools, until you say otherwise here
  const [have, setHave] = useState<string[]>(() => tools.filter((t) => kit.includes(t.id)).map((t) => t.id))
  const [wanted, setWanted] = useState<string[]>([])
  // Opening lands on the dialog's body, not on a chip that would look chosen
  const body = useRef<HTMLDivElement>(null)

  const owned = all.filter((i) => have.includes(i.id))
  const sold = all.filter((i) => !have.includes(i.id) && i.sold)
  const elsewhere = all.filter((i) => !have.includes(i.id) && !i.sold)
  // In the order they're listed: materials first, then tools
  const toGet = sold.filter((i) => wanted.includes(i.id)).map((i) => i.id)

  const tiles = (items: NeedItem[]) => items.map((i) => ({ id: i.id, name: i.name, Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i) }))
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

  const go = (items: string[]) => {
    // What you said about your tools is kept, for the next pattern
    for (const t of tools) setInKit(t.id, have.includes(t.id))
    onContinue(initialSize, items)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>What you need</DialogTitle>
          <DialogDescription>
            For {garment.name} in {garment.sizeNames?.[initialSize] ?? initialSize}. Choose what you’d like to get at Sigrid.
          </DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-6 overflow-y-auto p-1 outline-none">
          <section aria-labelledby="buy-have" className="flex flex-col gap-3">
            <h3 id="buy-have" className="eyebrow text-muted-foreground">You have these</h3>
            {owned.length > 0 ? (
              <ItemTiles label="You have these. Tap one you don’t have" items={tiles(owned)} chosen={have} onToggle={(id) => setHave(toggle(have, id))} />
            ) : (
              <p className="text-sm text-muted-foreground">Nothing yet. Tools you keep in Your tools show here.</p>
            )}
          </section>

          <section aria-labelledby="buy-get" className="flex flex-col gap-3">
            <h3 id="buy-get" className="eyebrow text-muted-foreground">Get these at Sigrid</h3>
            {sold.length > 0 ? (
              <ItemTiles label="Get these at Sigrid. Tap the ones you want" items={tiles(sold)} chosen={wanted} onToggle={(id) => setWanted(toggle(wanted, id))} />
            ) : (
              <p className="text-sm text-muted-foreground">You have everything Sigrid sells for this.</p>
            )}
          </section>

          {elsewhere.length > 0 && (
            <section aria-labelledby="buy-elsewhere" className="flex flex-col gap-3">
              <h3 id="buy-elsewhere" className="eyebrow text-muted-foreground">Not sold at Sigrid</h3>
              <ItemTiles label="Not sold at Sigrid" items={tiles(elsewhere)} />
            </section>
          )}
        </div>

        <DialogFooter>
          <Button size="lg" variant="ghost" onClick={() => go([])}>
            Skip the shop
          </Button>
          <Button size="lg" disabled={toGet.length === 0} onClick={() => go(toGet)}>
            {toGet.length === 0 ? 'Get at Sigrid' : `Get ${toGet.length} at Sigrid`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
