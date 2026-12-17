'use client'

import { IconCheck } from '@tabler/icons-react'

import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import type { SewingIcon } from '@/components/icons/sewing-icons'

export interface ItemTile {
  id: string
  name: string
  Icon: SewingIcon
}

/**
 * Things to choose from, as square tiles that wrap: the thing's picture over its name. Each is a Toggle (outline,
 * tile), so it has every control state; chosen ones are white with a 1px ink line and a small check in the corner.
 * Without `onToggle` the things are only shown, as tags (Badge, secondary) with their picture.
 */
export function ItemTiles({
  items,
  chosen = [],
  onToggle,
  label,
}: {
  items: ItemTile[]
  chosen?: string[]
  /** Leave out for things that can't be chosen */
  onToggle?: (id: string) => void
  /** The group's accessible name */
  label: string
}) {
  return (
    <ul className="flex flex-wrap gap-2" aria-label={label}>
      {items.map(({ id, name, Icon }) => {
        const on = chosen.includes(id)
        return (
          <li key={id} className="flex">
            {onToggle ? (
              <Toggle variant="outline" size="tile" pressed={on} onPressedChange={() => onToggle(id)} className="relative">
                <Icon aria-hidden />
                <span className="max-w-24 truncate">{name}</span>
                <IconCheck
                  aria-hidden
                  className="absolute top-1.5 right-1.5 size-3.5! opacity-0 transition-opacity duration-200 group-aria-pressed/toggle:opacity-100"
                />
              </Toggle>
            ) : (
              <Badge variant="secondary">
                <Icon data-icon="inline-start" aria-hidden />
                {name}
              </Badge>
            )}
          </li>
        )
      })}
    </ul>
  )
}
