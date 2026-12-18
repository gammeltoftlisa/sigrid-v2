'use client'

import { useState } from 'react'
import { cn } from 'cn'

import { Checkbox } from '@/components/ui/checkbox'
import { FabricIcon, type SewingIcon } from '@/components/icons/sewing-icons'
import { CategoryTabs } from '@/components/patterns/category-tabs'
import { PageTabs } from '@/components/patterns/page-tabs'
import { Panel } from '@/components/patterns/panel'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { amp } from '@/lib/amp'
import { getFabricNeed } from '@/lib/fabric/needs'
import { formatMeters } from '@/lib/fabric/pricing'
import { amountFor, basics, suppliesFor } from '@/lib/fabric/supplies'
import type { Garment, StandardSize } from '@/lib/types'

type Tab = 'materials' | 'tools'

/** A checkbox at the end of a row (the buy dialog: what to get) */
export interface NeedCheck {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
  /** Its accessible name, e.g. "Get the zip" */
  label: string
  /** The shops don't carry it: the box is there, but can't be ticked */
  disabled?: boolean
}

/**
 * One thing a pattern takes, the same everywhere: its picture, its name, what it's for under it in small text, and
 * on the right only how much, or one short word of where it stands. With `check`, a checkbox follows and the whole
 * row ticks it.
 */
export function NeedRow({
  id,
  Icon,
  name,
  detail,
  end,
  check,
}: {
  id?: string
  Icon: SewingIcon
  name: string
  detail?: string
  end?: React.ReactNode
  check?: NeedCheck
}) {
  const body = (
    <>
      <span aria-hidden className="icon-bubble size-8">
        <Icon />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm">{amp(name)}</span>
        {detail && <span className="text-xs text-muted-foreground">{amp(detail)}</span>}
      </span>
      {end && <span className="flex shrink-0 flex-col items-end text-right text-sm tabular-nums">{end}</span>}
    </>
  )
  const box = `need-${id ?? name}`
  return (
    <li>
      {check ? (
        <label htmlFor={box} className={cn('flex items-center gap-3 py-3', check.disabled ? 'cursor-default' : 'cursor-pointer')}>
          {body}
          <Checkbox id={box} checked={check.checked} disabled={check.disabled} onCheckedChange={(c) => check.onCheckedChange(c === true)} aria-label={check.label} />
        </label>
      ) : (
        <div className="flex items-center gap-3 py-3">{body}</div>
      )}
    </li>
  )
}

export const NeedList = ({ children }: { children: React.ReactNode }) => <ul className="need-list flex flex-col">{children}</ul>

/** Every supply and tool a pattern takes, once each: its own first, then the basics */
export function patternThings(garmentId: string) {
  const { special, complete } = suppliesFor(garmentId)
  const seen = new Set<string>()
  const all = [...special, ...basics].filter((s) => !seen.has(s.id) && !!seen.add(s.id))
  return {
    supplies: all.filter((s) => !s.tool),
    tools: all.filter((s) => s.tool),
    complete,
  }
}

/**
 * What a pattern takes, on its page, kept as short as it can be. Two tabs: Materials, everything that becomes the
 * thing you make (a small size switch, then the fabric and everything sewn into it, each with how much the size takes),
 * and
 * Tools, what you make it with. Each row is a picture and a name, with an amount on the right where there is one;
 * no explanations. It never asks what you have: the buy dialog does that.
 */
export function PatternNeeds({
  garment,
  initialSize,
  size: chosen,
  action,
  bare = false,
  defaultTab = 'materials',
}: {
  garment: Pick<Garment, 'id' | 'sizes' | 'sizeNames'>
  /** Your size, if the pattern comes in it */
  initialSize?: StandardSize | null
  /** The size chosen elsewhere (Before you start): no switch here, and no amounts until there is one */
  size?: StandardSize | null
  /** In the header instead of the size switch, such as Get what's missing */
  action?: React.ReactNode
  /** Just the lists, without the panel round them, such as in a dialog */
  bare?: boolean
  defaultTab?: Tab
}) {
  const [tab, setTab] = useState<Tab>(defaultTab)
  const need = getFabricNeed(garment.id)
  const { supplies, tools, complete } = patternThings(garment.id)
  const sizes = garment.sizes.filter((s) => need.meters[s])
  const fallback = sizes.includes('M') ? 'M' : sizes[0]
  const [own, setSize] = useState<StandardSize | undefined>(initialSize && sizes.includes(initialSize) ? initialSize : fallback)
  const controlled = chosen !== undefined
  const size = controlled ? (chosen ?? undefined) : own
    const fabricKinds = need.choices.map((c, i) => (i === 0 ? c.name : c.name.charAt(0).toLowerCase() + c.name.slice(1))).join(', ')

  // The size as a small button group of letters (S, M, L), as everywhere on the page, beside the title: it only
  // changes the amounts, so it stays out of the way of the lists
  const sizeSwitch = !controlled && sizes.length > 1 && size && (
    <CategoryTabs label="Size, for the amounts" options={sizes} value={size} onValueChange={(s) => setSize(s as StandardSize)} />
  )
  const materials = (
    <>
      <NeedList>
        <NeedRow Icon={FabricIcon} name="Fabric" detail={fabricKinds} end={size && need.meters[size] !== undefined ? formatMeters(need.meters[size]!) : undefined} />
        {supplies.map((s) => (
          <NeedRow key={s.id} Icon={supplyIcon(s)} name={s.name} end={amountFor(s, size)} />
        ))}
      </NeedList>
      {!complete && <p className="text-xs text-muted-foreground">The full list comes with the guide.</p>}
    </>
  )

  const lists = (
      <PageTabs
        label="What you need"
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: 'materials', label: 'Materials', content: materials },
          {
            value: 'tools',
            label: 'Tools',
            content: (
              <NeedList>
                {tools.map((s) => (
                  <NeedRow key={s.id} Icon={supplyIcon(s)} name={s.name} />
                ))}
              </NeedList>
            ),
          },
        ]}
      />
  )
  if (bare) return lists
  return (
    <Panel label="What you need" action={action ?? (sizeSwitch || undefined)}>
      {lists}
    </Panel>
  )
}
