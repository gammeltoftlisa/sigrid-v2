'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { IconCheck, IconPlus } from '@tabler/icons-react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern: everything it takes, at once, as one compact table, so you can see in a second whether
 * you have it all. Honest all the way: nothing is chosen for you, and going on with nothing chosen simply means the
 * pattern alone. One line per thing; what you can get first, then what Sigrid doesn't sell, then what you have:
 *
 *   What the Toiletry Bag takes                                    ×
 *   Tap + on what you'd like to get at Sigrid. Nothing is added unless you choose it.
 *   Item                     Amount   You have
 *   (o) Fabric                0.3 m                (+)             the shop cards' round +: a check once chosen
 *   (o) Zip                   30 cm                (+)
 *   (o) Wadding               0.5 m                                not sold at Sigrid: no button, said in words to
 *   (o) Pins                             ✓         (+)             a screen reader; Your tools: a check, and still
 *   Just the pattern                                               a + in case you want a new one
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
  // Nothing starts chosen: what you get is only ever what you choose
  const [wanted, setWanted] = useState<string[]>([])
  // Opening lands on the dialog's body, not on a box that would look chosen
  const body = useRef<HTMLDivElement>(null)

  // What you can get first, then what Sigrid doesn't sell, then what you have; each in the pattern's own order
  const rank = (i: NeedItem) => (has(i) ? 2 : i.sold ? 0 : 1)
  const rows = [...all].sort((a, b) => rank(a) - rank(b))

  // In the order they're listed: materials first, then tools
  const toGet = all.filter((i) => i.sold && wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const things = `${toGet.length} ${toGet.length === 1 ? 'thing' : 'things'}`
  const goingOn = owned ? (toGet.length ? things : 'Straight to sewing') : toGet.length ? `The pattern and ${things}` : 'Just the pattern'
  const icon = (i: NeedItem) => (i.id === 'fabric' ? FabricIcon : supplyIcon(i))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="flex max-h-[90svh] flex-col gap-4 sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>What the {garment.name} takes</DialogTitle>
          <DialogDescription>Tap + on what you’d like to get at Sigrid. Nothing is added unless you choose it.</DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="-m-1 flex min-h-0 flex-col gap-4 overflow-y-auto p-1 outline-none">
          <Table className="need-table" aria-label={`What the ${garment.name} takes`}>
            <TableHeader>
              <TableRow>
                <TableHead>Item</TableHead>
                <TableHead className="w-px text-right">Amount</TableHead>
                <TableHead className="w-px text-center">You have</TableHead>
                <TableHead className="w-px">
                  <span className="sr-only">Get at Sigrid</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((i) => {
                const Icon = icon(i)
                const chosen = wanted.includes(i.id)
                return (
                  <TableRow key={i.id}>
                    <TableCell>
                      <span className="flex items-center gap-3">
                        <span aria-hidden className="icon-bubble size-8">
                          <Icon />
                        </span>
                        {i.name}
                      </span>
                    </TableCell>
                    <TableCell className="text-right text-muted-foreground tabular-nums">{i.amount}</TableCell>
                    <TableCell className="text-center">
                      {has(i) && <IconCheck className="inline size-4" aria-label="You have it" />}
                    </TableCell>
                    <TableCell className="text-right">
                      {i.sold ? (
                        <Button
                          variant="outline"
                          size="icon-sm"
                          aria-pressed={chosen}
                          aria-label={chosen ? `Don’t get ${i.name.toLowerCase()}` : `Get ${i.name.toLowerCase()} at Sigrid`}
                          onClick={() => toggle(i.id)}
                        >
                          {chosen ? <IconCheck aria-hidden /> : <IconPlus aria-hidden />}
                        </Button>
                      ) : (
                        <span className="sr-only">Not sold at Sigrid</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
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
