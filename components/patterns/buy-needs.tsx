'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { IconCheck, IconPlus } from '@tabler/icons-react'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { amp } from '@/lib/amp'
import { useKit } from '@/lib/kit'
import type { Garment, StandardSize } from '@/lib/types'

/**
 * Before buying a pattern: everything it takes, at once, as one compact table, so you can see in a second whether
 * you have it all. Honest all the way: nothing is chosen for you, and going on with nothing chosen simply means the
 * pattern alone. One line per thing; what you can get first, then what Sigrid doesn't sell, then what you have:
 *
 *   What the Toiletry Bag takes                                    ×
 *   Tap + on what you'd like to get at Sigrid. Nothing is added unless you choose it.
 *   [ Materials               Amount       ]                      a grey bar that stays while the rows scroll
 *   (o) Fabric                0.3 m   (+)                          the shop cards' round +: a check once chosen
 *   (o) Wadding               0.5 m   Elsewhere
 *   [ Tools                   You have     ]                      takes over from Materials' bar
 *   (o) Pins                      ✓   (+)                          Your tools: a check, and still a + for a new one
 *   Just the pattern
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
  const materials = rows.filter((i) => !i.tool)
  const tools = rows.filter((i) => i.tool)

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

        <div ref={body} tabIndex={-1} className="flex min-h-0 flex-col gap-4 overflow-y-auto outline-none">
          <NeedTable title="Materials" column="Amount" rows={materials} wanted={wanted} toggle={toggle} icon={icon} end={(i) => i.amount} />
          <NeedTable title="Tools" column="You have" rows={tools} wanted={wanted} toggle={toggle} icon={icon} end={(i) => (has(i) ? <IconCheck className="inline size-4" aria-label="You have it" /> : null)} />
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

/**
 * One part of the list (Materials or Tools). Every part has the same columns, so together they read as one table. Its
 * header row is a round grey bar that stays at the top while the rows scroll under it, until the next part's takes over.
 */
function NeedTable({
  title,
  column,
  rows,
  wanted,
  toggle,
  icon,
  end,
}: {
  title: string
  /** The middle column: how much (materials) or whether you have it (tools) */
  column: string
  rows: NeedItem[]
  wanted: string[]
  toggle: (id: string) => void
  icon: (i: NeedItem) => React.ComponentType<{ className?: string }>
  end: (i: NeedItem) => React.ReactNode
}) {
  if (!rows.length) return null
  return (
    <Table className="need-table" aria-label={title}>
      {/* The same columns in every part, so Materials and Tools read as one table: the name takes half and wraps
          onto a second line when it's long, the rest share the other half evenly */}
      <colgroup>
        <col className="w-1/2" />
        <col className="w-1/4" />
        <col className="w-1/4" />
      </colgroup>
      <TableHeader>
        <TableRow>
          <TableHead>{title}</TableHead>
          <TableHead className="text-center">{column}</TableHead>
          <TableHead>
            <span className="sr-only">Get at Sigrid</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((i) => {
          const Icon = icon(i)
          const chosen = wanted.includes(i.id)
          const name = amp(i.name)
          return (
            <TableRow key={i.id}>
              <TableCell>
                <span className="flex items-center gap-3">
                  <span aria-hidden className="icon-bubble size-8">
                    <Icon />
                  </span>
                  <span className="min-w-0 text-pretty">{name}</span>
                </span>
              </TableCell>
              <TableCell className="text-center text-muted-foreground tabular-nums">{end(i)}</TableCell>
              <TableCell className="text-right">
                {i.sold ? (
                  <Button
                    variant="outline"
                    size="icon-sm"
                    aria-pressed={chosen}
                    aria-label={chosen ? `Don’t get ${name.toLowerCase()}` : `Get ${name.toLowerCase()} at Sigrid`}
                    onClick={() => toggle(i.id)}
                  >
                    {chosen ? <IconCheck aria-hidden /> : <IconPlus aria-hidden />}
                  </Button>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Elsewhere<span className="sr-only">: not sold at Sigrid</span>
                  </span>
                )}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}
