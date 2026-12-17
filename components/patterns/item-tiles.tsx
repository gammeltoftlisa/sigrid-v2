'use client'

import { motion } from 'motion/react'

import { Badge } from '@/components/ui/badge'
import { Toggle } from '@/components/ui/toggle'
import type { SewingIcon } from '@/components/icons/sewing-icons'
import { ease } from '@/components/patterns/reveal'

export interface ItemTile {
  id: string
  name: string
  Icon: SewingIcon
  /** A short word under the name: "You have it", "Not sold here" */
  note?: string
  /** Shown, but can't be chosen */
  disabled?: boolean
}

/**
 * Things to choose from, as square tiles that wrap: the thing's picture over its name. Each is a Toggle (outline,
 * tile), so it has every control state; chosen ones are white with a 1px ink line, nothing more. A `note` sits
 * quietly under the name; a `disabled` thing is shown but can't be chosen. When the order changes (chosen ones
 * first, say), each tile glides to its new place: transform only, so nothing on glass fades.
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
      {items.map(({ id, name, Icon, note, disabled }) => {
        const on = chosen.includes(id)
        return (
          <motion.li key={id} layout="position" transition={{ layout: { duration: 0.35, ease } }} className="flex">
            {onToggle ? (
              <Toggle variant="outline" size="tile" pressed={on} disabled={disabled} onPressedChange={() => onToggle(id)}>
                <Icon aria-hidden />
                <span className="flex flex-col items-center">
                  <span className="whitespace-nowrap">{name}</span>
                  {note && <span className="text-2xs whitespace-nowrap text-muted-foreground">{note}</span>}
                </span>
              </Toggle>
            ) : (
              <Badge variant="secondary">
                <Icon data-icon="inline-start" aria-hidden />
                {name}
              </Badge>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}
