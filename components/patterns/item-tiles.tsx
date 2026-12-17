'use client'

import { IconCheck } from '@tabler/icons-react'

import type { SewingIcon } from '@/components/icons/sewing-icons'

export interface ItemTile {
  id: string
  name: string
  Icon: SewingIcon
}

/**
 * Things to choose from, as small tiles that wrap: the thing's picture on top, its name under it. No line round
 * them, ever: a see-through ink fill, so they read on any surface (page, white, grey; light or dark), a little deeper
 * under the pointer and when pressed. Chosen: deeper still, with a small ink check in the corner. Without `onToggle`
 * the tiles are only shown: the rest fill, the name in grey (what can't be chosen here).
 */
export function ItemTiles({
  items,
  chosen = [],
  onToggle,
  label,
}: {
  items: ItemTile[]
  chosen?: string[]
  /** Leave out for tiles that can't be chosen */
  onToggle?: (id: string) => void
  /** The group's accessible name */
  label: string
}) {
  return (
    <ul className="item-tiles" aria-label={label}>
      {items.map(({ id, name, Icon }) => {
        const on = chosen.includes(id)
        const body = (
          <>
            <Icon aria-hidden className="size-5" />
            <span>{name}</span>
            {on && (
              <span className="item-tile-check" aria-hidden>
                <IconCheck className="size-3" />
              </span>
            )}
          </>
        )
        return (
          <li key={id} className="flex">
            {onToggle ? (
              <button type="button" className="item-tile" aria-pressed={on} onClick={() => onToggle(id)}>
                {body}
              </button>
            ) : (
              <div className="item-tile" data-disabled="">
                {body}
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
