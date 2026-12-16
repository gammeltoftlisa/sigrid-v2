import Link from 'next/link'
import { IconArrowRight } from '@tabler/icons-react'

import { Button } from '@/components/ui/button'
import { CategoryRow } from '@/components/shop/category-row'
import { ProductGrid } from './product-grid'

/**
 * One row of a browsing front, the same in the Shop and in Explore: the category's name as a section title,
 * "Show all" with how many there are, then its products in one row that scrolls sideways (as many per row as
 * `tiles`). Show all opens the category itself, where everything is in a grid.
 */
export function ProductRow({
  id,
  title,
  href,
  count,
  noun,
  children,
}: {
  id: string
  title: string
  /** The category's own page */
  href: string
  /** How many there are in all, for Show all's label */
  count: number
  /** What they are, for screen readers: "products", "patterns" */
  noun: string
  /** The cards: ShopCard, GarmentCard */
  children: React.ReactNode
}) {
  return (
    <section aria-labelledby={`row-${id}`} className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-4 px-1">
        <h2 id={`row-${id}`} className="page-section-title">{title}</h2>
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          className="shrink-0"
          render={<Link href={href} scroll={false} aria-label={`Show all ${title.toLowerCase()}, ${count} ${noun}`} />}
        >
          Show all
          <span className="tabular-nums text-muted-foreground">{count}</span>
          <IconArrowRight data-icon="inline-end" aria-hidden />
        </Button>
      </div>
      <ProductGrid>
        <CategoryRow label={title} products>
          {children}
        </CategoryRow>
      </ProductGrid>
    </section>
  )
}

/** The rows of a browsing front, one under the other */
export function ProductRows({ children }: { children: React.ReactNode }) {
  return <div className="flex flex-col gap-6">{children}</div>
}
