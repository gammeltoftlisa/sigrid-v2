'use client'

import { useRef, useState } from 'react'

import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { cn } from 'cn'
import { IconCheck, IconChevronDown, IconChevronUp, IconPlus, IconSelector } from '@tabler/icons-react'

import { Table, TableBody, TableCell, TableHead, TableRow } from '@/components/ui/table'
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
  // Any column sorts, up and then down; until one is pressed the order above stands
  const [sort, setSort] = useState<Sort | null>(null)
  const onSort = (key: SortKey) => setSort(sort?.key === key ? { key, dir: sort.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: 'asc' })
  const sorted = sort ? sortNeeds(rows, sort, has) : rows
  const materials = sorted.filter((i) => !i.tool)
  const tools = sorted.filter((i) => i.tool)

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

        <div ref={body} tabIndex={-1} className="flex min-h-0 flex-col overflow-y-auto outline-none">
          <Table className="need-table" aria-label={`What the ${garment.name} takes`}>
            {/* One set of columns for both parts: the name takes half and wraps onto a second line when it's long, the
                rest share the other half evenly */}
            <colgroup>
              <col className="w-1/2" />
              <col className="w-1/4" />
              <col className="w-1/4" />
            </colgroup>
            <NeedGroup sort={sort} onSort={onSort} title="Materials" column="amount" rows={materials} wanted={wanted} toggle={toggle} icon={icon} end={(i) => i.amount} />
            <NeedGroup sort={sort} onSort={onSort} title="Tools" column="have" rows={tools} wanted={wanted} toggle={toggle} icon={icon} end={(i) => (has(i) ? <IconCheck className="inline size-4" aria-label="You have it" /> : null)} />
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

/**
 * One part of the table (Materials or Tools): its own header row, a round grey bar that stays at the top while its rows
 * scroll under it, until the next part's header slides up and covers it.
 */
type SortKey = 'name' | 'amount' | 'have' | 'get'
type Sort = { key: SortKey; dir: 'asc' | 'desc' }

const COLUMN: Record<Exclude<SortKey, 'name'>, string> = { amount: 'Amount', have: 'You have', get: 'Get' }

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

/** A column's header: its name and which way it sorts, pressed to sort up, then down */
function SortHead({ label, sortKey, sort, onSort, align }: { label: string; sortKey: SortKey; sort: Sort | null; onSort: (k: SortKey) => void; align?: 'center' | 'end' }) {
  const on = sort?.key === sortKey
  const Arrow = !on ? IconSelector : sort.dir === 'asc' ? IconChevronUp : IconChevronDown
  return (
    <TableHead scope="col" aria-sort={on ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'} className={cn(align === 'center' && 'text-center', align === 'end' && 'text-right')}>
      <Button variant="ghost" size="sm" className="need-sort" onClick={() => onSort(sortKey)}>
        {label}
        <Arrow data-icon="inline-end" aria-hidden className={cn(!on && 'opacity-50')} />
      </Button>
    </TableHead>
  )
}

function NeedGroup({
  sort,
  onSort,
  title,
  column,
  rows,
  wanted,
  toggle,
  icon,
  end,
}: {
  sort: Sort | null
  onSort: (key: SortKey) => void
  title: string
  /** The middle column: how much (materials) or whether you have it (tools) */
  column: 'amount' | 'have'
  rows: NeedItem[]
  wanted: string[]
  toggle: (id: string) => void
  icon: (i: NeedItem) => React.ComponentType<{ className?: string }>
  end: (i: NeedItem) => React.ReactNode
}) {
  if (!rows.length) return null
  return (
    <TableBody>
      <TableRow data-group-head>
        <SortHead label={title} sortKey="name" sort={sort} onSort={onSort} />
        <SortHead label={COLUMN[column]} sortKey={column} sort={sort} onSort={onSort} align="center" />
        <SortHead label={COLUMN.get} sortKey="get" sort={sort} onSort={onSort} align="end" />
      </TableRow>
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
  )
}
