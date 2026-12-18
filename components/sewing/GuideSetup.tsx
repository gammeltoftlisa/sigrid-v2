'use client'

import { useState } from 'react'
import Link from 'next/link'
import { IconArrowRight, IconPrinter } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { Panel } from '@/components/patterns/panel'
import { SizePicker } from '@/components/patterns/size-picker'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { amp } from '@/lib/amp'
import { standardSizes } from '@/lib/data'
import { needItems } from '@/lib/fabric/need-items'
import { isWorn, loadSavedSize, sizeLabel } from '@/lib/sizes'
import type { Garment, StandardSize, UserMeasurements } from '@/lib/types'

const fieldLabels: Record<keyof UserMeasurements, string> = { bust: 'Bust', waist: 'Waist', hips: 'Hips', height: 'Height', inseam: 'Inseam' }

/**
 * The first thing a guide shows, the same wherever Start sewing was pressed: one page, three short parts, then the
 * one button. Only what matters before step 1.
 *
 *   Before you start
 *   Choose a size        [ S ] [ M ] [ L ]                       clothes: your size, its body measurements
 *   What you need        Fabric · 0.5 m  Zip · 30 cm  Pins …      read only; Find it in the shop
 *   Your pattern         Print it at 100%, then cut out the pieces.  [ Print the pattern ]
 *   [ Start sewing in M  → ]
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

  // The names are the same in every size; the amounts show once a size is chosen
  const things = needItems(garment, size ?? garment.sizes[0])
  const tiles = (tools: boolean) =>
    things
      .filter((i) => !!i.tool === tools)
      .map((i) => ({ id: i.id, name: amp(i.name), Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i), note: size ? i.amount : undefined }))
  const chart: (keyof UserMeasurements)[] = garment.category === 'Bottoms' ? ['waist', 'hips', 'inseam'] : ['bust', 'waist', 'hips']
  const printHref = garment.patternPdf ?? `/garment/${garment.id}/pattern?print=true${size ? `&size=${size}` : ''}`

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-(--grid-gutter) overflow-y-auto pb-1">
      <h2 className="title-lg">Before you start</h2>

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

      <Panel
        label="What you need"
        action={
          <Button variant="ghost" size="sm" nativeButton={false} render={<Link href={`/fabric?garment=${garment.id}`} />}>
            Find it in the shop
          </Button>
        }
      >
        <div className="flex flex-col gap-4">
          <ItemTiles label="Materials" items={tiles(false)} />
          <ItemTiles label="Tools" items={tiles(true)} />
        </div>
      </Panel>

      <Panel glass label="Your pattern">
        <div className="flex flex-col gap-4">
          <p className="text-sm text-muted-foreground">Print it at 100%, then cut out the pieces.</p>
          <div>
            <Button variant="outline" nativeButton={false} render={<a href={printHref} target="_blank" rel="noopener" />}>
              <IconPrinter data-icon="inline-start" />
              Print the pattern
            </Button>
          </div>
        </div>
      </Panel>

      <Button size="lg" className="w-full shrink-0" disabled={!size} onClick={() => size && onStart(size)}>
        {size ? `Start sewing in ${sizeLabel(size, garment)}` : 'Start sewing'}
        <IconArrowRight data-icon="inline-end" />
      </Button>
    </div>
  )
}
