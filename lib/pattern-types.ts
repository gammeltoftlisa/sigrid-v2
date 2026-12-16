import {
  IconHanger,
  IconHanger2,
  IconJacket,
  IconLayoutGrid,
  IconRulerMeasure,
  IconShirt,
  IconSun,
  IconSnowflake,
  IconTriangle,
  IconTriangleInverted,
  IconRectangleVertical,
  type Icon as TablerIcon,
} from '@tabler/icons-react'

import type { Garment, GarmentCategory } from './types'

/**
 * Explore's types, built like the shop's categories: a type (Tops) and the kinds inside it (Short sleeves).
 * Nobody tags a pattern by hand: the kind is read from its name (then its description), so patterns from the
 * studio land in the right place too. A pattern that matches no kind is still under "All tops".
 */
export interface PatternSub {
  slug: string
  name: string
  icon: TablerIcon
  /** Words that put a pattern here, checked in this type's order */
  words: RegExp
}

export interface PatternType {
  category: GarmentCategory
  slug: string
  icon: TablerIcon
  subs: PatternSub[]
}

export const patternTypes: PatternType[] = [
  {
    category: 'Tops',
    slug: 'tops',
    icon: IconShirt,
    subs: [
      { slug: 'short-sleeves', name: 'Short sleeves', icon: IconSun, words: /\b(cap[- ]sleeve|short[- ]sleeve|t-shirt|tee)\b/i },
      { slug: 'sleeveless', name: 'Sleeveless', icon: IconHanger, words: /\b(camisole|cami|tank|sleeveless|strap|straps|off[- ]shoulder|halter|bandeau)\b/i },
      { slug: 'long-sleeves', name: 'Long sleeves', icon: IconSnowflake, words: /\b(shirt|blouse|long[- ]sleeve|cardigan|sweater|jumper)\b/i },
    ],
  },
  {
    category: 'Bottoms',
    slug: 'bottoms',
    icon: IconHanger2,
    subs: [
      { slug: 'jeans', name: 'Jeans', icon: IconRulerMeasure, words: /\b(jeans|denim)\b/i },
      { slug: 'trousers', name: 'Trousers', icon: IconHanger2, words: /\b(trousers|pants|slacks|culottes)\b/i },
      { slug: 'shorts', name: 'Shorts', icon: IconSun, words: /\bshorts\b/i },
      { slug: 'skirts', name: 'Skirts', icon: IconTriangle, words: /\bskirt\b/i },
    ],
  },
  {
    category: 'Dresses',
    slug: 'dresses',
    icon: IconTriangleInverted,
    subs: [
      { slug: 'mini', name: 'Mini dresses', icon: IconTriangleInverted, words: /\bmini\b/i },
      { slug: 'midi', name: 'Midi dresses', icon: IconTriangleInverted, words: /\bmidi\b/i },
      { slug: 'maxi', name: 'Maxi dresses', icon: IconRectangleVertical, words: /\bmaxi\b/i },
    ],
  },
  {
    category: 'Outerwear',
    slug: 'outerwear',
    icon: IconJacket,
    subs: [
      { slug: 'jackets', name: 'Jackets', icon: IconJacket, words: /\b(jacket|blazer|bomber)\b/i },
      { slug: 'coats', name: 'Coats', icon: IconJacket, words: /\bcoat\b/i },
    ],
  },
]

export const allPatternsIcon = IconLayoutGrid

export const typeBySlug = (slug?: string) => patternTypes.find((t) => t.slug === slug)
export const typeOf = (category: GarmentCategory) => patternTypes.find((t) => t.category === category)!

/** Which kind a pattern is, from its name first and then its description; null when nothing says */
export function subOf(g: Pick<Garment, 'category' | 'name' | 'description'>): PatternSub | null {
  const type = typeOf(g.category)
  for (const text of [g.name, g.description]) {
    const hit = type.subs.find((s) => s.words.test(text))
    if (hit) return hit
  }
  return null
}

/** The link to a type, or to a kind inside it */
export const exploreHref = (type?: PatternType, sub?: PatternSub) =>
  type ? `/explore?type=${type.slug}${sub ? `&sub=${sub.slug}` : ''}` : '/explore'
