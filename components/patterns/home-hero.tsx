import Link from 'next/link'
import { IconArrowRight, IconHanger, IconNeedleThread, IconRuler2 } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { GarmentImage } from '@/components/garment/GarmentImage'
import type { Garment } from '@/lib/types'

const how = [
  { icon: IconHanger, title: 'Choose a pattern', text: 'Start with something easy.' },
  { icon: IconRuler2, title: 'Pick your size', text: 'Your fabric is worked out for you.' },
  { icon: IconNeedleThread, title: 'Sew step by step', text: 'Stop anytime, it’s saved.' },
]

/**
 * The welcome on Home for someone who hasn't started anything: what Sigrid is for, the easiest way in, and how it
 * goes, beside a few of the patterns you could make. One main action (the easiest pattern), one way to see them all.
 */
export function HomeHero({ first, photos }: { first: Garment; photos: Garment[] }) {
  return (
    <section className="home-hero" aria-labelledby="home-hero-title">
      <div className="home-hero-text">
        <div className="flex flex-col gap-3">
          <p className="kicker text-muted-foreground">Welcome to Sigrid</p>
          <h1 id="home-hero-title">Make your first piece</h1>
          <p className="max-w-prose text-base text-muted-foreground">
            Pick a pattern, choose your size, then sew it one calm step at a time. Every step is explained, and your progress is saved as you go.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="lg" nativeButton={false} render={<Link href={`/garment/${first.id}`} />}>
            Start with {first.name}
            <IconArrowRight data-icon="inline-end" />
          </Button>
          <Button size="lg" variant="outline" nativeButton={false} render={<Link href="/explore" />}>
            Explore all patterns
          </Button>
        </div>
        <ol className="grid gap-3 sm:grid-cols-3">
          {how.map(({ icon: Icon, title, text }) => (
            <li key={title} className="flex items-start gap-3 sm:flex-col">
              <span className="icon-bubble size-9 shrink-0"><Icon className="size-4" aria-hidden /></span>
              <span className="flex flex-col gap-0.5">
                <span className="text-sm font-medium">{title}</span>
                <span className="text-xs text-muted-foreground">{text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
      {/* A few of the patterns you could make, as one picture */}
      <div className="home-hero-photos" aria-hidden>
        {photos.slice(0, 3).map((g) => (
          <GarmentImage key={g.id} name={g.name} photoSrc={g.photo} sizes="(min-width: 768px) 20vw, 33vw" className="h-full min-w-0 flex-1" />
        ))}
      </div>
    </section>
  )
}
