import Link from 'next/link'
import { cn } from 'cn'

import { Card, CardTitle } from '@/components/ui/card'
import { ProgressSegments } from '@/components/patterns/progress-segments'
import { GarmentGallery } from '@/components/garment/GarmentGallery'
import type { Difficulty } from '@/lib/types'
import { PhotoLabel } from '@/components/patterns/photo-label'

/**
 * A garment or creator pattern in a grid, the same tile as the shop's: a square photo on its own, then under it a
 * container with the name, one quiet detail line (who made it, how hard, how long) and the price.
 * The whole tile is one link. Progress replaces the price for started projects.
 */
export function GarmentCard({
  href,
  name,
  difficulty,
  time,
  price,
  byline,
  progress,
  tag,
  lead,
  description,
  photoSrc,
  photos,
  className,
  action,
}: {
  href: string
  name: string
  difficulty: Difficulty
  time?: string
  price?: number
  byline?: string
  /** 0–100, only for started projects */
  progress?: number
  /** Small label over the image, e.g. "In progress" */
  tag?: string
  /** The featured tile at the start of a grid: twice as wide and tall, with the description */
  lead?: boolean
  /** Shown on the lead tile only */
  description?: string
  /** The photo attached to the garment; see GarmentImage */
  photoSrc?: string | null
  /** Every photo, the cover first: more than one can be swiped through on the tile */
  photos?: string[]
  className?: string
  /** At the end of the price line: the round + that adds the pattern to the bag */
  action?: React.ReactNode
}) {
  const details = [byline, difficulty, time].filter(Boolean).join(' · ')
  return (
    <Card data-variant="product" className={cn('group/tile relative gap-3 pt-0', lead && 'tile-lead', className)}>
      {/* One white container: the photo inside it, the details under it, as in the shop */}
      <GarmentGallery
        name={name}
        photoSrc={photoSrc}
        photos={photos}
        href={href}
        sizes={lead ? '(min-width: 1280px) 40vw, (min-width: 768px) 60vw, 100vw' : undefined}
        className="product-image aspect-square"
        imageClassName="hover-zoom"
      >
        {tag && <PhotoLabel className="absolute top-3 left-3">{tag}</PhotoLabel>}
      </GarmentGallery>
      <div className="product-info flex flex-1 flex-col gap-2">
        <div className="flex flex-col gap-0.5">
          {lead && <p className="kicker">Featured pattern</p>}
          <CardTitle className="line-clamp-2">
            <Link href={href} className="outline-none after:absolute after:inset-0">
              {name}
            </Link>
          </CardTitle>
          {details && <p className="truncate text-xs text-muted-foreground">{details}</p>}
          {lead && description && <p className="mt-1 line-clamp-2 max-w-md text-sm text-muted-foreground">{description}</p>}
        </div>
        {progress !== undefined ? (
          <div className="mt-auto flex items-center gap-2">
            <ProgressSegments label={`${name} progress`} valueText={`${progress}%`} segments={[{ key: 'all', size: 100, done: progress }]} className="flex-1" />
            <span className="text-xs text-muted-foreground tabular-nums">{progress}%</span>
          </div>
        ) : (
          price !== undefined && (
            <div className="mt-auto flex items-center gap-2">
              <p className="text-sm tabular-nums">€{price}</p>
              {action}
            </div>
          )
        )}
      </div>
    </Card>
  )
}
