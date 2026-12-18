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
 * Before buying a pattern, two steps in one dialog.
 *
 *   1  Get everything in one go?                     one question, nothing else to read
 *      Buy the materials and tools for the …         why it asks, and that you choose next
 *                   I'll sort it myself   [ Show what I need ]
 *
 *   2  What you need                                 everything it takes, as ItemTiles in two groups
 *      Materials                                     only what Sigrid sells, as tiles; the ink line = get it here.
 *      [fabric] [zip] [thread]                       Not in Your tools: chosen to start. Chosen first, in the
 *      Tools                                         order chosen; tapping glides them. "You have it" under
 *      [needle] [chalk] [pins · You have it]         the name for what's in Your tools
 *      Not sold at Sigrid                            a group like the others, so it's plainly only these:
 *      (Wadding) (Zip foot)                          tags, which can't be chosen, and one line on where to look;
 *      Get these yourself, or use what you have…     none when Sigrid sells it all
 *                      I'll sort it myself   [ Get 7 at Sigrid ]
 *
 * Saying you already have something happens in the wizard too ("I have this"), one thing at a time.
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
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  const [step, setStep] = useState<'ask' | 'choose'>('ask')
  // Everything Sigrid sells that you don't seem to have starts chosen
  const [wanted, setWanted] = useState<string[]>(() => all.filter((i) => i.sold && !has(i)).map((i) => i.id))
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
      note: has(i) ? 'You have it' : i.amount,
    }))
  // In each group: what's chosen, always first, then the rest Sigrid sells, then what you seem to have, then what
  // can't be chosen (not sold here), so the faded tiles sit together at the end. Tapping one moves it, gliding
  // Chosen ones in the order they were chosen, so one you add again goes to the end of the chosen
  const rank = (i: NeedItem) => (wanted.includes(i.id) ? 0 : has(i) ? 2 : 1)
  const sorted = (items: NeedItem[]) =>
    [...items].sort((a, b) => rank(a) - rank(b) || (rank(a) === 0 ? wanted.indexOf(a.id) - wanted.indexOf(b.id) : 0))
  // Only what can be chosen is a tile; what Sigrid doesn't sell is one quiet line under them
  const materials = sorted(all.filter((i) => i.sold && !i.tool))
  const tools = sorted(all.filter((i) => i.sold && i.tool))
  const elsewhere = all.filter((i) => !i.sold && !has(i)).map((i) => i.name)

  const show = () => {
    setStep('choose')
    requestAnimationFrame(() => body.current?.focus())
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{step === 'ask' ? 'Get everything in one go?' : 'What you need'}</DialogTitle>
          <DialogDescription>
            {step === 'ask'
              ? `Buy the materials and tools for the ${garment.name} together with the pattern, so you have it all when you start. You choose what to get next.`
              : `Everything the ${garment.name} takes. Tap what you’d like to get at Sigrid.`}
          </DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-6 overflow-y-auto p-1 outline-none">
          {step === 'choose' && (
            <>
              {materials.length > 0 && (
                <section aria-labelledby="needs-materials" className="flex flex-col gap-3">
                  <h3 id="needs-materials" className="eyebrow text-muted-foreground">Materials</h3>
                  <ItemTiles label="Materials. Choose what to get" items={tiles(materials)} chosen={wanted} onToggle={toggle} />
                </section>
              )}
              {tools.length > 0 && (
                <section aria-labelledby="needs-tools" className="flex flex-col gap-3">
                  <h3 id="needs-tools" className="eyebrow text-muted-foreground">Tools</h3>
                  <ItemTiles label="Tools. Choose what to get" items={tiles(tools)} chosen={wanted} onToggle={toggle} />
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
                  <p className="text-sm text-muted-foreground">
                    Get {elsewhere.length === 1 ? 'this' : 'these'} yourself, or use what you have at home.
                  </p>
                </section>
              )}
            </>
          )}
        </div>

        <DialogFooter>
          {step === 'ask' ? (
            <>
              <Button size="lg" variant="outline" onClick={() => onContinue(initialSize, [])}>
                I’ll sort it myself
              </Button>
              <Button size="lg" onClick={show}>
                Show what I need
              </Button>
            </>
          ) : (
            <>
              <Button size="lg" variant="outline" onClick={() => onContinue(initialSize, [])}>
                I’ll sort it myself
              </Button>
              <Button size="lg" disabled={toGet.length === 0} onClick={() => onContinue(initialSize, toGet)}>
                {toGet.length === 0 ? 'Get at Sigrid' : `Get ${toGet.length} at Sigrid`}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
