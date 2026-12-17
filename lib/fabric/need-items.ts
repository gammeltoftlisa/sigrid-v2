import { getFabricNeed, metersFor } from './needs'
import { formatMeters } from './pricing'
import { basics as basicSupplies, suppliesFor } from './supplies'
import type { Garment, StandardSize } from '@/lib/types'

/** One thing a pattern takes, as the buy dialog and the guide list it */
export interface NeedItem {
  /** A supply id, or "fabric" */
  id: string
  name: string
  detail?: string
  /** A tool you keep, which can be saved in Your tools */
  tool?: boolean
  /** The shops carry it */
  sold: boolean
}

/** Everything a pattern takes in a size: the fabric, what this pattern needs specially, then the basics */
export function needItems(garment: Pick<Garment, 'id'>, size: StandardSize): NeedItem[] {
  const need = getFabricNeed(garment.id)
  const { special } = suppliesFor(garment.id)
  const fabric: NeedItem = { id: 'fabric', name: 'Fabric', detail: `${formatMeters(metersFor(need, size))} of ${need.choices.map((c) => c.name.toLowerCase()).join(', ')}`, sold: true }
  const seen = new Set<string>()
  const supplies = [...special, ...basicSupplies].filter((s) => !seen.has(s.id) && !!seen.add(s.id))
  return [fabric, ...supplies.map((s) => ({ id: s.id, name: s.name, detail: s.detail, tool: s.tool, sold: !!s.search }))]
}
