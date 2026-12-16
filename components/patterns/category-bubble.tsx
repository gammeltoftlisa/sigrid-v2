import Link from 'next/link'

import { Button } from '@/components/ui/button'
import type { SewingIcon } from '@/components/icons/sewing-icons'

/**
 * A category as a bubble with its picture, in a CategoryRow under a browsing bar: the shop's categories and
 * Explore's types alike. With `href` it goes somewhere (the one you're in is marked current); with `onClick` it
 * picks a filter on the page (the chosen one is pressed). Either way it looks the same.
 */
export function CategoryBubble({
  href,
  onClick,
  active,
  icon: Icon,
  children,
}: {
  href?: string
  onClick?: () => void
  active?: boolean
  /** A sewing icon (components/icons/sewing-icons) or a Tabler one */
  icon: SewingIcon
  children: React.ReactNode
}) {
  const content = (
    <>
      <Icon data-icon="inline-start" aria-hidden />
      {children}
    </>
  )
  if (href) {
    return (
      <Button variant="outline" nativeButton={false} className="category-bubble shrink-0" render={<Link href={href} scroll={false} aria-current={active ? 'page' : undefined} />}>
        {content}
      </Button>
    )
  }
  return (
    <Button variant="outline" className="category-bubble shrink-0" aria-pressed={active} onClick={onClick}>
      {content}
    </Button>
  )
}
