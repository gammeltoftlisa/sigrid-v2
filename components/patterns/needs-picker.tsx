'use client'

import { useRouter } from 'next/navigation'

import { FabricIcon } from '@/components/icons/sewing-icons'
import { ItemTiles } from '@/components/patterns/item-tiles'
import { supplyIcon } from '@/components/patterns/supply-icon'
import { amp } from '@/lib/amp'
import { needItems, type NeedItem } from '@/lib/fabric/need-items'
import { useKit } from '@/lib/kit'
import { getStepHref, loadShoppingList, saveShoppingList } from '@/lib/shopping-list'
import type { Garment, StandardSize } from '@/lib/types'

/** What a pattern needs in a size, split the way every picker shows it: what the shop sells, then what it doesn't */
export function useNeeds(garment: Pick<Garment, 'id'>, size: StandardSize | null, fallback: StandardSize) {
  const kit = useKit()
  const all = needItems(garment, size ?? fallback)
  const has = (i: NeedItem) => !!i.tool && kit.includes(i.id)
  // What you don't have first, then what's in Your tools
  const sold = [...all.filter((i) => i.sold && !has(i)), ...all.filter((i) => i.sold && has(i))]
  const elsewhere = all.filter((i) => !i.sold)
  return { sold, elsewhere, has }
}

/**
 * What a pattern needs, the same everywhere (the buy dialog, Before you start, the guide's Details): what the Sigrid
 * shop sells as tiles to tap ("Zip · 30 cm", "Pins · You have it"), then one quiet line of what it doesn't. The
 * amounts show once a size is chosen.
 */
export function NeedsPicker({
  garment,
  size,
  wanted,
  onToggle,
}: {
  garment: Pick<Garment, 'id' | 'sizes'>
  size: StandardSize | null
  wanted: string[]
  onToggle: (id: string) => void
}) {
  const { sold, elsewhere, has } = useNeeds(garment, size, garment.sizes[0])
  const names = elsewhere.map((i, n) => (n === 0 ? amp(i.name) : amp(i.name).toLowerCase()))
  return (
    <div className="flex flex-col gap-4">
      <ItemTiles
        label="From the Sigrid shop"
        items={sold.map((i) => ({ id: i.id, name: amp(i.name), Icon: i.id === 'fabric' ? FabricIcon : supplyIcon(i), note: has(i) ? 'You have it' : size ? i.amount : undefined }))}
        chosen={wanted}
        onToggle={onToggle}
      />
      {names.length > 0 && <p className="text-sm text-muted-foreground">Our shop doesn’t have: {names.join(', ')}</p>}
    </div>
  )
}

/** Getting what's chosen: one step per thing in the wizard, then checkout. Products already picked for a thing still chosen are kept. */
export function useGetNeeds(garmentId: string) {
  const router = useRouter()
  return (size: StandardSize, items: string[]) => {
    if (!items.length) return
    const before = loadShoppingList(garmentId)
    const picks = Object.fromEntries(Object.entries(before?.picks ?? {}).filter(([item]) => items.includes(item)))
    saveShoppingList({ garmentId, size, items, picks })
    router.push(getStepHref(garmentId, items[0]))
  }
}
