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
  /** A short word under the name: an amount, "You have it" */
  note?: string
  /** Shown, but can't be chosen */
  disabled?: boolean
}

/**
 * Things to choose from, as tiles that wrap and hug what's in them: the thing's picture over its name and note on one line, never a fixed
 * size, so a long name or a second line always fits inside the padding. Each is a Toggle (outline,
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
              <Toggle variant="outline" size="tile" className="item-tile" pressed={on} disabled={disabled} onPressedChange={() => onToggle(id)}>
                <Icon aria-hidden />
                {/* The name and how much (or that you have it) on one line, the amount quieter */}
                <span className="flex items-baseline gap-1.5 whitespace-nowrap">
                  <span>{name}</span>
                  {note && (
                    <>
                      <span aria-hidden className="text-muted-foreground">
                        ·
                      </span>
                      <span className="text-muted-foreground tabular-nums">{note}</span>
                    </>
                  )}
                </span>
              </Toggle>
            ) : (
              <Badge variant="secondary">
                <Icon data-icon="inline-start" aria-hidden />
                {name}
                {note && <span className="text-muted-foreground tabular-nums">· {note}</span>}
              </Badge>
            )}
          </motion.li>
        )
      })}
    </ul>
  )
}
