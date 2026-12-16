import Link from 'next/link'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { CreatorAvatar } from '@/components/patterns/creator-avatar'
import type { Creator, Pattern } from '@/lib/types'

/**
 * A pattern maker, the same tile as every product: a few of their patterns as one picture on its own, then
 * under it a white container with the person (avatar, name, handle), what they make and how many patterns
 * they have. The whole card links to their page.
 */
export function MakerCard({ creator, patterns }: { creator: Creator; patterns: Pattern[] }) {
  return (
    <Link href={`/creator/${creator.id}`} className="group/maker flex flex-col outline-none">
      {/* Up to three of their patterns side by side, sharing the width: no empty spots when they have fewer */}
      <div className="product-image flex aspect-wide gap-0.5 overflow-hidden rounded-(--image-radius) bg-muted">
        {patterns.slice(0, 3).map((p) => (
          <GarmentImage key={p.id} name={p.name} sizes="(min-width: 1024px) 10vw, 30vw" className="h-full min-w-0 flex-1" imageClassName="hover-zoom" />
        ))}
      </div>
      <div className="product-info flex flex-1 flex-col gap-3">
        <div className="flex items-center gap-3">
          <CreatorAvatar creator={creator} size="lg" />
          <div className="flex min-w-0 flex-col">
            <span className="title-sm truncate">{creator.name}</span>
            <span className="truncate text-xs text-muted-foreground">{creator.handle}</span>
          </div>
        </div>
        <p className="line-clamp-2 text-sm text-muted-foreground">{creator.bio}</p>
        <span className="mt-auto text-xs text-muted-foreground tabular-nums">
          {patterns.length} {patterns.length === 1 ? 'pattern' : 'patterns'}
        </span>
      </div>
    </Link>
  )
}
