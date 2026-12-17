import Link from 'next/link'
import { cn } from 'cn'

import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import type { Creator } from '@/lib/types'

/** A creator's initial in a round grey avatar. `profile` is the big one in their ProfileHeader. */
export function CreatorAvatar({
  creator,
  size = 'default',
  className,
}: {
  creator: Pick<Creator, 'name'>
  /** profile: fills the photo spot of a ProfileHeader, as your own photo does on You */
  size?: 'sm' | 'default' | 'lg' | 'profile'
  className?: string
}) {
  if (size === 'profile') {
    return (
      <Avatar className={cn('aspect-square size-auto w-full', className)}>
        <AvatarFallback className="title-xl bg-card">{creator.name[0]}</AvatarFallback>
      </Avatar>
    )
  }
  return (
    <Avatar size={size} className={className}>
      {/* The page's grey, so it shows on white rows and cards */}
      <AvatarFallback className="bg-background font-medium text-foreground">{creator.name[0]}</AvatarFallback>
    </Avatar>
  )
}

/** Who made a pattern, as a small link to their page: their avatar and handle. Above a pattern's name. */
export function MakerByline({ creator }: { creator: Pick<Creator, 'id' | 'name' | 'handle'> }) {
  return (
    <Link href={`/creator/${creator.id}`} className="maker-byline">
      <CreatorAvatar creator={creator} size="sm" />
      {creator.handle}
    </Link>
  )
}

/** Who designed a pattern that isn't a Sigrid maker's: "Pattern by Tilda", the name a link to their own site */
export function PatternCredit({ credit }: { credit: { name: string; url: string } }) {
  return (
    <p className="pattern-credit">
      Pattern by{' '}
      <a href={credit.url} target="_blank" rel="noopener">
        {credit.name}
      </a>
    </p>
  )
}
