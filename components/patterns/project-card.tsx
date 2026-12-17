import Link from 'next/link'

import { Button } from '@/components/ui/button'
import { ProgressSegments } from '@/components/patterns/progress-segments'
import { GarmentImage } from '@/components/garment/GarmentImage'

/**
 * One project inside a ProductGrid, the same tile as the shop's: the garment photo on its own, then a container
 * with the name, the next step, a progress line and one way back in. A finished one needs only the way back.
 */
export function ProjectCard({
  name,
  photoSrc,
  href,
  continueHref,
  nextStep,
  done,
  total,
  primary = false,
}: {
  name: string
  /** The photo attached to the garment; see GarmentImage */
  photoSrc?: string | null
  href: string
  continueHref: string
  nextStep?: string
  done: number
  total: number
  /** The page's one main action: only the project to pick up first gets the filled button */
  primary?: boolean
}) {
  const hasGuide = total > 0
  const finished = hasGuide && done >= total
  return (
    <article className="flex flex-col gap-3">
      <Link href={href} aria-label={`Open ${name}`} className="block rounded-(--image-radius) outline-none">
        <GarmentImage name={name} photoSrc={photoSrc} sizes="(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 100vw" className="product-image aspect-square rounded-(--image-radius)" />
      </Link>
      {/* Under the photo, as in the shop: one container with the name, what's next, how far, and the way back in */}
      <div className="product-info flex flex-1 flex-col gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="title-sm line-clamp-2">{name}</h3>
          {!finished && <p className="line-clamp-2 text-xs text-muted-foreground">{nextStep ?? 'Guide coming soon'}</p>}
        </div>
        {hasGuide && !finished && (
          <div className="flex items-center gap-2">
            <ProgressSegments label={`${name} progress`} valueText={`${done} of ${total} steps done`} segments={[{ key: 'all', size: Math.max(total, 1), done }]} className="flex-1" />
            <span className="text-2xs text-muted-foreground tabular-nums">{done} / {total}</span>
          </div>
        )}
        <Button variant={primary ? 'default' : 'outline'} className="mt-auto w-full" nativeButton={false} render={<Link href={hasGuide && !finished ? continueHref : href} />}>
          {finished || !hasGuide ? 'View pattern' : done === 0 ? 'Start sewing' : 'Continue'}
        </Button>
      </div>
    </article>
  )
}
