import Link from 'next/link'

import { cn } from 'cn'
import { Toggle, toggleVariants } from '@/components/ui/toggle'
import type { SewingIcon } from '@/components/icons/sewing-icons'

/**
 * A category as a square bubble, its picture over its name, in a CategoryRow under a browsing bar: the shop's
 * categories and Explore's kinds alike. It is a Toggle (outline, tile). With `href` it goes somewhere (the one
 * you're in is current); with `onClick` it picks a filter on the page (the chosen one is pressed). Either way the
 * chosen one is white with a 1px ink line.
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
      <Icon aria-hidden />
      <span className="max-w-full truncate">{children}</span>
    </>
  )
  if (href) {
    return (
      <Link
        href={href}
        scroll={false}
        aria-current={active ? 'page' : undefined}
        data-slot="toggle"
        className={cn(toggleVariants({ variant: 'outline', size: 'tile' }), 'shrink-0')}
      >
        {content}
      </Link>
    )
  }
  return (
    <Toggle variant="outline" size="tile" className="shrink-0" pressed={!!active} onPressedChange={() => onClick?.()}>
      {content}
    </Toggle>
  )
}
