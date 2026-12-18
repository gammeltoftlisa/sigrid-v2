'use client'

import { useState } from 'react'
import { IconArrowRight, IconPrinter } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { BuyNeedsDialog } from '@/components/patterns/buy-needs'
import { loadNeedsOrder } from '@/lib/needs-order'
import { useGetNeeds } from '@/components/patterns/needs-picker'
import { PatternNeeds } from '@/components/patterns/pattern-needs'
import { Panel } from '@/components/patterns/panel'
import { PanelSheet } from '@/components/patterns/panel-sheet'
import { SizePicker } from '@/components/patterns/size-picker'
import { standardSizes } from '@/lib/data'
import { isWorn, loadSavedSize, sizeLabel } from '@/lib/sizes'
import type { Garment, StandardSize, UserMeasurements } from '@/lib/types'

const fieldLabels: Record<keyof UserMeasurements, string> = { bust: 'Bust', waist: 'Waist', hips: 'Hips', height: 'Height', inseam: 'Inseam' }

const printHrefFor = (garment: Garment, size: StandardSize | null) =>
  garment.patternPdf ?? `/garment/${garment.id}/pattern?print=true${size ? `&size=${size}` : ''}`

/**
 * What the pattern needs, the same list as on its page, in the size chosen. Get what's missing opens the same
 * dialog as when buying the pattern, straight at choosing (the pattern is yours), then the wizard and checkout.
 */
function NeedsPanel({ garment, size }: { garment: Garment; size: StandardSize | null }) {
  const [open, setOpen] = useState(false)
  const getNeeds = useGetNeeds(garment.id)
  return (
    <>
      <PatternNeeds
        garment={garment}
        size={size}
        action={
          <Button variant="ghost" size="sm" disabled={!size} onClick={() => setOpen(true)}>
            Get what’s missing
          </Button>
        }
      />
      {size && <BuyNeedsDialog key={open ? 'open' : 'closed'} owned ordered={open ? loadNeedsOrder(garment.id) : null} garment={garment} open={open} onOpenChange={setOpen} initialSize={size} onContinue={getNeeds} />}
    </>
  )
}

/** The pattern to print, and (before step 1) the box that says it's done */
function PatternPanel({ garment, size, printed }: { garment: Garment; size: StandardSize | null; printed?: { value: boolean; onChange: (v: boolean) => void } }) {
  return (
    <Panel glass label="Your pattern" description="Print it at 100%, then cut out the pieces.">
      <div className="flex flex-col gap-4">
        <div>
          <Button variant="outline" nativeButton={false} render={<a href={printHrefFor(garment, size)} target="_blank" rel="noopener" />}>
            <IconPrinter data-icon="inline-start" />
            Print the pattern
          </Button>
        </div>
        {printed && (
          <label className="flex cursor-pointer items-center gap-3 text-sm">
            <Checkbox checked={printed.value} onCheckedChange={(c) => printed.onChange(c === true)} />
            It’s printed
          </label>
        )}
      </div>
    </Panel>
  )
}

/**
 * The first thing a guide shows, the same wherever Start sewing was pressed. Two things to do (a size, the pattern
 * printed), and what you need beside them. From a laptop: what to do on the left with Start under it, what you need
 * on the right. Phones: size, what you need, the pattern, Start.
 *
 *   Before you start
 *   Choose a size   [ S ] [ M ] [ L ]          | What you need             Get what's missing
 *   Your pattern    [Print the pattern]        | Materials | Tools
 *                   [ ] It's printed           | (o) Fabric           0.5 m
 *   [ Start sewing in M  → ]                   | (o) Zip              30 cm …
 */
export default function GuideSetup({
  garment,
  initialSize,
  onStart,
}: {
  garment: Garment
  /** A size already chosen, such as for a shopping list; otherwise your profile's, for clothes only */
  initialSize?: StandardSize | null
  onStart: (size: StandardSize) => void
}) {
  const worn = isWorn(garment)
  const profile = worn ? loadSavedSize() : null
  const pick = (s: StandardSize | null | undefined) => (s && garment.sizes.includes(s) ? s : null)
  const [size, setSize] = useState<StandardSize | null>(pick(initialSize) ?? pick(profile))
  const [printed, setPrinted] = useState(false)
  const chart: (keyof UserMeasurements)[] = garment.category === 'Bottoms' ? ['waist', 'hips', 'inseam'] : ['bust', 'waist', 'hips']
  const ready = !!size && printed

  return (
    <div className="min-h-0 flex-1 overflow-y-auto pb-1">
      {/* Phones: one column (size, what you need, the pattern, Start). From lg: what to do on the left (5 of 12), what you
          need on the right (7), each a column of its own so neither leaves gaps in the other */}
      <div className="flex flex-col gap-(--grid-gutter) lg:grid lg:grid-cols-12 lg:items-start">
        <h2 className="title-lg lg:col-span-12">Before you start</h2>

        <div className="contents lg:col-span-5 lg:flex lg:flex-col lg:gap-(--grid-gutter)">
          <div className="order-1">
            <Panel glass label={worn ? 'Choose your size' : 'Choose a size'}>
              <div className="flex flex-col gap-4">
                <SizePicker sizes={garment.sizes} value={size} onValueChange={setSize} details={worn ? undefined : garment.sizeDetails} />
                {worn && size && (
                  <dl className="grid grid-cols-3 gap-2">
                    {chart.map((f) => (
                      <div key={f} className="flex flex-col gap-1 rounded-(--control-radius) bg-card px-3 py-2 text-center">
                        <dt className="text-xs text-muted-foreground">{fieldLabels[f]}</dt>
                        <dd className="text-sm font-medium whitespace-nowrap tabular-nums">{standardSizes[size][f]} cm</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {/* Chosen from your profile: said, never chosen silently */}
                {worn && size && size === profile && <p className="text-sm text-muted-foreground">{size} is the size on your profile.</p>}
              </div>
            </Panel>
          </div>
          <div className="order-3">
            <PatternPanel garment={garment} size={size} printed={{ value: printed, onChange: setPrinted }} />
          </div>
          <div className="order-4 flex flex-col gap-2">
            <Button size="lg" className="w-full" disabled={!ready} onClick={() => size && ready && onStart(size)}>
              {size ? `Start sewing in ${sizeLabel(size, garment)}` : 'Start sewing'}
              <IconArrowRight data-icon="inline-end" />
            </Button>
            {/* Why it can't be pressed yet, the one thing left */}
            {!ready && <p className="text-center text-xs text-muted-foreground">{!size ? 'Choose a size to start.' : 'Tick that the pattern is printed to start.'}</p>}
          </div>
        </div>

        <div className="order-2 lg:order-none lg:col-span-7">
          <NeedsPanel garment={garment} size={size} />
        </div>
      </div>
    </div>
  )
}

/**
 * The same as Before you start, from inside the guide (Details in the top bar): the size you're sewing (Change opens
 * the size choice, which says what would be lost), what you need, and the pattern to print again.
 */
export function GuideDetails({
  garment,
  size,
  open,
  onOpenChange,
  onChangeSize,
}: {
  garment: Garment
  size: StandardSize
  open: boolean
  onOpenChange: (open: boolean) => void
  onChangeSize: () => void
}) {
  return (
    <PanelSheet open={open} onOpenChange={onOpenChange} title="Details">
      <div className="container-body flex min-h-0 flex-1 flex-col gap-(--grid-gutter) overflow-y-auto">
        <Panel
          glass
          label="Size"
          action={
            <Button variant="outline" size="sm" onClick={onChangeSize}>
              Change
            </Button>
          }
        >
          <p className="title-md tabular-nums">
            {sizeLabel(size, garment)}
            {garment.sizeDetails?.[size] && <span className="text-sm text-muted-foreground"> · {garment.sizeDetails[size]}</span>}
          </p>
        </Panel>
        <NeedsPanel garment={garment} size={size} />
        <PatternPanel garment={garment} size={size} />
      </div>
    </PanelSheet>
  )
}
