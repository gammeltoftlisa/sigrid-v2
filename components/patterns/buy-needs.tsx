'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { cn } from 'cn'
import { IconCheck, IconChevronDown, IconChevronUp, IconSelector } from '@tabler/icons-react'

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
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
 *   Before you start your Toiletry Bag                             ×
 *   Here's everything it needs. Tick anything you'd like from the Sigrid shop. Already have it all, or rather
 *   shop elsewhere? Just press Continue.
 *   ( Item ⇅          Amount ⇅   You have ⇅   Get ⇅ )            one round grey header that stays while rows scroll
 *   (o) Fabric          0.3 m                    [ ]              a checkbox: choosing, not buying yet
 *   (o) Wadding         0.5 m                    Elsewhere
 *   (o) Pins                        ✓            [ ]              Your tools: a check, and still a box for a new one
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
}: {
  garment: Garment
  open: boolean
  onOpenChange: (open: boolean) => void
  /** The size the amounts are for */
  initialSize: StandardSize
  /** With the size and what to get, in the order the wizard goes through them; none = the pattern alone */
  onContinue: (size: StandardSize, items: string[]) => void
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
  // Any column sorts, up and then down; until one is pressed the order above stands
  const [sort, setSort] = useState<Sort | null>(null)
  const onSort = (key: SortKey) => setSort(sort?.key === key ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })
  const sorted = sort ? sortNeeds(rows, sort, has) : rows

  // In the order they're listed: materials first, then tools
  const toGet = all.filter((i) => i.sold && wanted.includes(i.id)).map((i) => i.id)
  const toggle = (id: string) => setWanted(wanted.includes(id) ? wanted.filter((x) => x !== id) : [...wanted, id])
  const icon = (i: NeedItem) => (i.id === 'fabric' ? FabricIcon : supplyIcon(i))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent initialFocus={body} className="dialog-wide flex max-h-[90svh] flex-col gap-4">
        <DialogHeader>
          <DialogTitle>Before you start your {garment.name}</DialogTitle>
          <DialogDescription>
            Here’s everything it needs. Tick anything you’d like from the Sigrid shop. Already have it all, or rather shop elsewhere? Just press Continue.
          </DialogDescription>
        </DialogHeader>

        <div ref={body} tabIndex={-1} className="flex min-h-0 flex-col overflow-y-auto outline-none">
          <Table className="need-table" aria-label={`What the ${garment.name} needs`}>
            {/* The name takes the most room and wraps onto a second line when it's long; the rest share the remainder */}
            <colgroup>
              <col className="w-2/5" />
              <col className="w-1/5" />
              <col className="w-1/5" />
              <col className="w-1/5" />
            </colgroup>
            <TableHeader>
              <TableRow>
                <SortHead label="Item" sortKey="name" sort={sort} onSort={onSort} />
                <SortHead label="Amount" sortKey="amount" sort={sort} onSort={onSort} align="center" />
                <SortHead label="You have" sortKey="have" sort={sort} onSort={onSort} align="center" />
                <SortHead label="Get" sortKey="get" sort={sort} onSort={onSort} align="end" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.map((i) => (
                <NeedLine key={i.id} item={i} has={has(i)} chosen={wanted.includes(i.id)} toggle={toggle} Icon={icon(i)} />
              ))}
            </TableBody>
          </Table>
        </div>

        <DialogFooter>
          <Button size="lg" onClick={() => onContinue(initialSize, toGet)}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

type SortKey = 'name' | 'amount' | 'have' | 'get'
type Sort = { key: SortKey; dir: 'asc' | 'desc' }

/** An amount as one number to sort by: lengths in cm, anything else by its count; none last */
function amountValue(amount?: string) {
  const m = amount?.match(/([\d.]+)\s*(mm|cm|m)?\b/)
  if (!m) return Infinity
  const n = parseFloat(m[1])
  return m[2] === 'm' ? n * 100 : m[2] === 'mm' ? n / 10 : n
}

/** Sorted by one column. "Get" sorts by what Sigrid sells, not by what's chosen, so rows never jump as you tap + */
function sortNeeds(rows: NeedItem[], { key, dir }: Sort, has: (i: NeedItem) => boolean) {
  const value = (i: NeedItem): number | string =>
    key === 'name' ? amp(i.name).toLowerCase() : key === 'amount' ? amountValue(i.amount) : key === 'have' ? (has(i) ? 0 : 1) : i.sold ? 0 : 1
  const sign = dir === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    const x = value(a)
    const y = value(b)
    // Nothing to sort by (a tool's amount) stays last either way
    if (x === Infinity || y === Infinity) return x === y ? 0 : x === Infinity ? 1 : -1
    return (typeof x === 'string' ? x.localeCompare(y as string) : x - (y as number)) * sign
  })
}

/** What each column means, on hover or focus of its title */
const TIP: Record<SortKey, string> = {
  name: 'Everything the pattern takes, materials and tools.',
  amount: 'How much to get in your size.',
  have: 'Tools you’ve saved in Your tools, on You.',
  get: 'Tick what you’d like from the Sigrid shop. Elsewhere means Sigrid doesn’t sell it.',
}

/** A column's header: its name and which way it sorts, pressed to sort up, then down */
function SortHead({ label, sortKey, sort, onSort, align }: { label: string; sortKey: SortKey; sort: Sort | null; onSort: (k: SortKey) => void; align?: 'center' | 'end' }) {
  const on = sort?.key === sortKey
  const Arrow = !on ? IconSelector : sort.dir === 'asc' ? IconChevronUp : IconChevronDown
  return (
    <TableHead scope="col" aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn(align === 'center' && 'text-center', align === 'end' && 'text-right')}>
      <Tooltip>
        <TooltipTrigger render={<Button variant="ghost" size="sm" className="need-sort" onClick={() => onSort(sortKey)} />}>
          {label}
          <Arrow data-icon="inline-end" aria-hidden className={cn(!on && 'opacity-50')} />
        </TooltipTrigger>
        <TooltipContent>{TIP[sortKey]}</TooltipContent>
      </Tooltip>
    </TableHead>
  )
}

/** One thing: its picture and name, how much, whether you have it, and the + to get it at Sigrid */
function NeedLine({
  item: i,
  has,
  chosen,
  toggle,
  Icon,
}: {
  item: NeedItem
  has: boolean
  chosen: boolean
  toggle: (id: string) => void
  Icon: React.ComponentType<{ className?: string }>
}) {
  const name = amp(i.name)
  const box = `get-${i.id}`
  return (
    <TableRow>
      <TableCell>
        <span className="flex items-center gap-3">
          <span aria-hidden className="icon-bubble size-8">
            <Icon />
          </span>
          {/* The name ticks the box too, so the whole thing is easy to hit */}
          {i.sold ? (
            <label htmlFor={box} className="min-w-0 cursor-pointer text-pretty">
              {name}
            </label>
          ) : (
            <span className="min-w-0 text-pretty">{name}</span>
          )}
        </span>
      </TableCell>
      <TableCell className="text-center text-muted-foreground tabular-nums">{i.amount}</TableCell>
      <TableCell className="text-center">{has && <IconCheck className="inline size-4" aria-label="You have it" />}</TableCell>
      <TableCell className="text-right">
        {i.sold ? (
          <Checkbox id={box} checked={chosen} onCheckedChange={() => toggle(i.id)} aria-label={`Get ${name.toLowerCase()} from the Sigrid shop`} />
        ) : (
          <span className="text-xs text-muted-foreground">
            Elsewhere<span className="sr-only">: not sold at Sigrid</span>
          </span>
        )}
      </TableCell>
    </TableRow>
  )
}
