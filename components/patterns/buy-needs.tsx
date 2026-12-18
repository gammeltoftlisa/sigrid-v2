'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern: everything it takes, at once, so you can see in a second whether you have it all.
 * Honest all the way: nothing is chosen for you, and going on with nothing chosen simply means the pattern alone.
 *
 *   What the Toiletry Bag takes                                    ×
 *   Tap what you'd like to get at Sigrid. Nothing is added unless you choose it.
 *   [Fabric 0.3 m] [Lining 0.5 m] [Zip 30 cm] [Thread] [Needle] …    the only thing to tap: what Sigrid sells and
 *                                                                    you don't seem to have (ItemTiles, none chosen)
 *   You have: Pins, fabric scissors, tape measure                    from Your tools: plain words, information only
 *   Not at Sigrid: Wadding, zip foot, printer                        the same; none when Sigrid sells it all
 *   ──────────────
 *   Just the pattern                                                 what Continue goes on with, said plainly
 *   [ Continue ]                                                     the one action, always the same meaning
 *
 * Saying you already have something happens in the wizard too ("I have this"), one thing at a time.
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
  /** The pattern is already yours, so going on with nothing chosen starts sewing */
  owned?: boolean
}) {
  const kit = useKit()
  const all = needItems(garment, initialSize)
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  // Nothing starts chosen: what you get is only ever what you tap
  const [wanted, setWanted] = useState<string[]>([])
  // Opening lands on the dialog's body, not on a tile that would look chosen
  const body = useRef<HTMLDivElement>(null)

  const atSigrid = all.filter((i) => i.sold && !has(i))
  const yours = all.filter((i) => has(i)).map((i) => i.name)
  const elsewhere = all.filter((i) => !i.sold && !has(i)).map((i) => i.name)

  // In the order they're listed: materials first, then tools
  const toGet = atSigrid.filter((i) => wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const things = `${toGet.length} ${toGet.length === 1 ? 'thing' : 'things'}`
  const goingOn = owned ? (toGet.length ? things : 'Straight to sewing') : toGet.length ? `The pattern and ${things}` : 'Just the pattern'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>What the {garment.name} takes</DialogTitle>
          <DialogDescription>Tap what you’d like to get at Sigrid. Nothing is added unless you choose it.</DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1 outline-none">
          {atSigrid.length > 0 && (
            <ItemTiles
              label="At Sigrid. Choose what to get"
              items={atSigrid.map((i) => ({ id: i.id, name: i.name, Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i), note: i.amount }))}
              chosen={wanted}
              onToggle={toggle}
            />
          )}
          {(yours.length > 0 || elsewhere.length > 0) && (
            <dl className="flex flex-col gap-2">
              {yours.length > 0 && <TagLine label="You have" names={yours} />}
              {elsewhere.length > 0 && <TagLine label="Not at Sigrid" names={elsewhere} />}
            </dl>
          )}
        </div>

        <DialogFooter>
          <div className="flex w-full flex-col gap-2 sm:w-auto">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {goingOn}
            </p>
            <Button size="lg" onClick={() => onContinue(initialSize, toGet)}>
              Continue
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

/** A quiet line of what isn't chosen here: its label, then the names in plain words, so it reads as information */
function TagLine({ label, names }: { label: string; names: string[] }) {
  const lower = names.map((n, i) => (i === 0 ? n : n.charAt(0).toLowerCase() + n.slice(1)))
  return (
    <div className="text-sm text-muted-foreground">
      <dt className="inline font-medium text-foreground">{label}: </dt>
      <dd className="inline">{lower.join(', ')}</dd>
    </div>
  )
}
