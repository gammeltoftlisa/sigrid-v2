'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { Checkbox } from '@/components/ui/checkbox'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern: everything it takes, at once, as one compact table, so you can see in a second whether
 * you have it all. Honest all the way: nothing is ticked for you, and going on with nothing ticked simply means the
 * pattern alone. One line per thing, its columns lined up across the sections:
 *
 *   What the Toiletry Bag takes                                    ×
 *   Tick what you'd like to get at Sigrid. Nothing is added unless you choose it.
 *   Item                          Amount   At Sigrid
 *   YOU DON'T SEEM TO HAVE                                         what you can act on, first: the only rows with a
 *   (o) Fabric                     0.3 m      [ ]                  box, and the whole row ticks it
 *   (o) Zip                        30 cm      [ ]
 *   NOT AT SIGRID                                                  still needed, so before what you have
 *   (o) Wadding                    0.5 m
 *   YOU HAVE                                                       from Your tools, last: nothing to do
 *   (o) Pins
 *   Just the pattern                                               what Continue goes on with, said plainly
 *   [ Continue ]                                                   the one action, always the same meaning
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
  /** The pattern is already yours, so going on with nothing ticked starts sewing */
  owned?: boolean
}) {
  const kit = useKit()
  const all = needItems(garment, initialSize)
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  // Nothing starts ticked: what you get is only ever what you choose
  const [wanted, setWanted] = useState<string[]>([])
  // Opening lands on the dialog's body, not on a box that would look chosen
  const body = useRef<HTMLDivElement>(null)

  const missing = all.filter((i) => i.sold && !has(i))
  const elsewhere = all.filter((i) => !i.sold && !has(i))
  const yours = all.filter((i) => has(i))

  // In the order they're listed: materials first, then tools
  const toGet = missing.filter((i) => wanted.includes(i.id)).map((i) => i.id)
  const tick = (id: string, on: boolean) => setWanted(on ? [...wanted, id] : wanted.filter((x) => x !== id))
  const things = `${toGet.length} ${toGet.length === 1 ? 'thing' : 'things'}`
  const goingOn = owned ? (toGet.length ? things : 'Straight to sewing') : toGet.length ? `The pattern and ${things}` : 'Just the pattern'
  const icon = (i: NeedItem) => (i.id === 'fabric' ? FabricIcon : supplyIcon(i))

  const section = (title: string, items: NeedItem[], choose = false) =>
    items.length > 0 && (
      <TableBody>
        <TableRow>
          <TableHead colSpan={3} scope="colgroup" className="eyebrow text-muted-foreground">
            {title}
          </TableHead>
        </TableRow>
        {items.map((i) => {
          const box = `get-${i.id}`
          const Icon = icon(i)
          const cell = (children: React.ReactNode) => (choose ? <label htmlFor={box}>{children}</label> : children)
          return (
            <TableRow key={i.id} data-choose={choose || undefined}>
              <TableCell>
                {cell(
                  <span className="flex items-center gap-3">
                    <span aria-hidden className="icon-bubble size-8">
                      <Icon />
                    </span>
                    {i.name}
                  </span>,
                )}
              </TableCell>
              <TableCell className="text-right text-muted-foreground tabular-nums">{cell(i.amount ?? '')}</TableCell>
              <TableCell className="text-center">
                {choose && (
                  <Checkbox id={box} checked={wanted.includes(i.id)} onCheckedChange={(c) => tick(i.id, c === true)} aria-label={`Get ${i.name.toLowerCase()} at Sigrid`} />
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What the {garment.name} takes</DialogTitle>
          <DialogDescription>Tick what you’d like to get at Sigrid. Nothing is added unless you choose it.</DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1 outline-none">
          <Table className="need-table" aria-label={`What the ${garment.name} takes`}>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-px text-right">Amount</TableHead>
                <TableHead className="w-px text-center">At Sigrid</TableHead>
              </TableRow>
            </TableHeader>
            {section('You don’t seem to have', missing, true)}
            {section('Not at Sigrid', elsewhere)}
            {section('You have', yours)}
          </Table>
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
