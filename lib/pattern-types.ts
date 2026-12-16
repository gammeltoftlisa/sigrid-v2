import {
  BlouseIcon,
  CoatIcon,
  DressIcon,
  HangerIcon,
  JacketIcon,
  JeansIcon,
  ShirtIcon,
  ShortsIcon,
  SkirtIcon,
  TeeIcon,
  TrousersIcon,
  type SewingIcon,
} from '@/components/icons/sewing-icons'

import type { Garment, GarmentCategory } from './types'

/**
 * Explore's kinds of garment, split the way a clothes shop splits its floor: tops, blouses, shirts, skirts, shorts,
 * trousers, jeans, dresses, jackets, coats. Nobody tags a pattern by hand: its kind is read from its name, then its
 * description, so patterns from the studio land in the right place too. A pattern whose words say nothing falls back
 * on its broad category (a top is a Top, a bottom is Trousers).
 */
export interface PatternKind {
  slug: string
  name: string
  icon: SewingIcon
  /** Words in a name or description that make a pattern this kind */
  words: RegExp
  /** The broad category a pattern of this kind is saved under */
  category: GarmentCategory
}

/** In the order a shop shows them */
export const patternKinds: PatternKind[] = [
  { slug: 'tops', name: 'Tops', icon: TeeIcon, category: 'Tops', words: /\b(top|tee|t-shirt|camisole|cami|tank|bandeau|crop)\b/i },
  { slug: 'blouses', name: 'Blouses', icon: BlouseIcon, category: 'Tops', words: /\bblouses?\b/i },
  { slug: 'shirts', name: 'Shirts', icon: ShirtIcon, category: 'Tops', words: /(?<!t-)\bshirts?\b/i },
  { slug: 'skirts', name: 'Skirts', icon: SkirtIcon, category: 'Bottoms', words: /\bskirts?\b/i },
  { slug: 'shorts', name: 'Shorts', icon: ShortsIcon, category: 'Bottoms', words: /\bshorts\b/i },
  { slug: 'trousers', name: 'Trousers', icon: TrousersIcon, category: 'Bottoms', words: /\b(trousers|pants|slacks|culottes)\b/i },
  { slug: 'jeans', name: 'Jeans', icon: JeansIcon, category: 'Bottoms', words: /\b(jeans|denim)\b/i },
  { slug: 'dresses', name: 'Dresses', icon: DressIcon, category: 'Dresses', words: /\b(dress|dresses|gown|jumpsuit|playsuit)\b/i },
  { slug: 'jackets', name: 'Jackets', icon: JacketIcon, category: 'Outerwear', words: /\b(jacket|blazer|bomber|cape|cardigan)\b/i },
  { slug: 'coats', name: 'Coats', icon: CoatIcon, category: 'Outerwear', words: /\b(coat|trench|parka)\b/i },
]

/** Explore's "All patterns" bubble */
export const allPatternsIcon = HangerIcon

/** Checked most specific first: Jeans before Trousers, a Blouse or a Shirt before a Top, a Coat before a Jacket */
const matchOrder = ['jeans', 'shorts', 'skirts', 'trousers', 'dresses', 'coats', 'jackets', 'blouses', 'shirts', 'tops'].map(
  (slug) => patternKinds.find((k) => k.slug === slug)!,
)

/** Where a broad category goes when nothing in the words says more */
const fallback: Record<GarmentCategory, string> = { Tops: 'tops', Bottoms: 'trousers', Dresses: 'dresses', Outerwear: 'jackets' }

export const kindBySlug = (slug?: string) => patternKinds.find((k) => k.slug === slug)

/** Which kind a pattern is: its name first, then its description, within its broad category; then the fallback */
export function kindOf(g: Pick<Garment, 'category' | 'name' | 'description'>): PatternKind {
  const candidates = matchOrder.filter((k) => k.category === g.category)
  for (const text of [g.name, g.description ?? '']) {
    const hit = candidates.find((k) => k.words.test(text))
    if (hit) return hit
  }
  return kindBySlug(fallback[g.category])!
}

/** The link to a kind, or to all of Explore */
export const exploreHref = (kind?: PatternKind) => (kind ? `/explore?type=${kind.slug}` : '/explore')
