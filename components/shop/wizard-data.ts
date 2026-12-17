import { getImageProps } from 'next/image'

import { CARD_PHOTO_SIZES } from '@/components/patterns/fabric-card'
import { getFabricNeed } from '@/lib/fabric/needs'
import { findSupply } from '@/lib/fabric/supplies'
import type { FabricListing, FabricSearchResponse } from '@/lib/fabric/types'
import type { Garment } from '@/lib/types'

/**
 * The wizard's products, fetched once and kept for the visit, so going back and forth never waits, and fetched ahead
 * for the things still to come while you choose, photos included. Moving on is then instant: the next thing's cards
 * arrive in one wave with their photos, never placeholders first.
 */

/** The same search the shop makes for this thing of this pattern */
export function queryFor(garment: Pick<Garment, 'id' | 'published'>, step: string) {
  const supply = step === 'fabric' ? null : findSupply(garment.id, step)
  if (supply?.search) return `q=${encodeURIComponent(supply.search)}`
  return garment.published ? `q=${encodeURIComponent(getFabricNeed(garment.id).choices[0].query)}` : `garment=${garment.id}`
}

const FRESH = 10 * 60_000
const done = new Map<string, { at: number; data: FabricSearchResponse }>()
const inflight = new Map<string, Promise<FabricSearchResponse>>()

/** Already here, to show at once */
export function cachedListings(query: string): FabricSearchResponse | undefined {
  const hit = done.get(query)
  return hit && Date.now() - hit.at < FRESH ? hit.data : undefined
}

/** Fetches once; asking again while it's on its way waits for the same answer */
export function loadListings(query: string): Promise<FabricSearchResponse> {
  const hit = cachedListings(query)
  if (hit) return Promise.resolve(hit)
  let p = inflight.get(query)
  if (!p) {
    p = fetch(`/api/fabrics?${query}`, { signal: AbortSignal.timeout(30_000) })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((data: FabricSearchResponse) => {
        if (!Array.isArray(data?.listings)) throw new Error('Unexpected answer')
        done.set(query, { at: Date.now(), data })
        return data
      })
      .finally(() => inflight.delete(query))
    inflight.set(query, p)
  }
  return p
}


const warmed = new Set<string>()
/** Loads the first photos of a thing still to come, through the same optimiser and sizes the card uses */
export function warmPhotos(listings: FabricListing[], count = 8) {
  for (const l of listings.slice(0, count)) {
    if (!l.image || warmed.has(l.image)) continue
    warmed.add(l.image)
    const { props } = getImageProps({ src: l.image, alt: '', fill: true, sizes: CARD_PHOTO_SIZES })
    const img = new window.Image()
    img.decoding = 'async'
    if (props.sizes) img.sizes = props.sizes
    if (props.srcSet) img.srcset = props.srcSet
    img.src = props.src
  }
}
