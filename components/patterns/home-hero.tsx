import Link from 'next/link'
import { IconArrowRight } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { GarmentImage } from '@/components/garment/GarmentImage'
import type { Garment } from '@/lib/types'

/**
 * The welcome on Home for someone who hasn't started anything: one line on what Sigrid is for and one way in,
 * in its own white container, beside three of the patterns you could make as separate photos (from lg).
 */
export function HomeHero({ photos }: { photos: Garment[] }) {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="home-hero-text">
        <div className="flex flex-col gap-3">
          <h1 id="home-hero-title">Make your first piece</h1>
          <p className="max-w-prose text-base text-muted-foreground">Choose a pattern and sew it one step at a time.</p>
        </div>
        <Button size="lg" className="w-full sm:w-fit" nativeButton={false} render={<Link href="/explore" />}>
          Explore all patterns
          <IconArrowRight data-icon="inline-end" />
        </Button>
      </div>
      {/* A few of the patterns you could make, as photos like the product cards': their own corners, their own lift */}
      <div className="home-hero-photos" aria-hidden>
        {photos.slice(0, 3).map((g) => (
          <div key={g.id} className="product-image home-hero-photo">
            <GarmentImage name={g.name} photoSrc={g.photo} sizes="(min-width: 1024px) 16vw, 0px" className="size-full" />
          </div>
        ))}
      </div>
    </section>
  )
}
