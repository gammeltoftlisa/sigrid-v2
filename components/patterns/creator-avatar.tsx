'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useState } from 'react'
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

/**
 * Who a product is from, above its name: their picture and their name, nothing else. The same for a maker on Sigrid
 * (their page), a designer from outside (their site, in a new tab) and a shop (its logo). Without a picture, their
 * initial stands in. `lead` says how they belong to it where that isn't clear: "Pattern by".
 */
export function Byline({ name, lead, image, href, external }: { name: string; lead?: string; image?: string; href?: string; external?: boolean }) {
  const [broken, setBroken] = useState(false)
  const body = (
    <>
      <Avatar>
        {image && !broken ? (
          <Image src={image} alt="" fill sizes="32px" className="rounded-full bg-background object-cover" onError={() => setBroken(true)} />
        ) : (
          <AvatarFallback className="bg-background font-medium text-foreground">{name[0]}</AvatarFallback>
        )}
      </Avatar>
      <span>{lead ? `${lead} ${name}` : name}</span>
    </>
  )
  if (!href) return <p className="byline">{body}</p>
  return external ? (
    <a href={href} target="_blank" rel="noopener" className="byline byline-link">
      {body}
      <span className="sr-only"> (opens their site in a new tab)</span>
    </a>
  ) : (
    <Link href={href} className="byline byline-link">
      {body}
    </Link>
  )
}

/** A maker on Sigrid: their picture and handle, to their page */
export const MakerByline = ({ creator }: { creator: Pick<Creator, 'id' | 'name' | 'handle'> & { avatar?: string } }) => (
  <Byline name={creator.handle} image={creator.avatar} href={`/creator/${creator.id}`} />
)

/** A designer from outside Sigrid: their mark and name, to their own site */
export const PatternCredit = ({ credit }: { credit: { name: string; url: string; image?: string } }) => (
  <Byline name={credit.name} image={credit.image} href={credit.url} external />
)
