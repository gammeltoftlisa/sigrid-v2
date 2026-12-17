import {
  BagIcon,
  BlouseIcon,
  CoatIcon,
  DressIcon,
  JacketIcon,
  JeansIcon,
  JumperIcon,
  ShirtIcon,
  ShortsIcon,
  SkirtIcon,
  TankTopIcon,
  TeeIcon,
  TrousersIcon,
  type SewingIcon,
} from '@/components/icons/sewing-icons'

import type { Garment, GarmentCategory } from './types'

/** A kind inside a kind, as a shop splits Tops into T-shirts and Tank tops */
export interface PatternSub {
  slug: string
  name: string
  icon: SewingIcon
  /** Words in a name or description that put a pattern here */
  words: RegExp
}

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
  /** What's inside it, in the order a shop shows them; only those with patterns get a bubble */
  subs?: PatternSub[]
  /** Words in a name or description that make a pattern this kind */
  words: RegExp
  /** The broad category a pattern of this kind is saved under */
  category: GarmentCategory
}

/** In the order a shop shows them */
export const patternKinds: PatternKind[] = [
  {
    slug: 'tops',
    name: 'Tops',
    icon: TeeIcon,
    category: 'Tops',
    words: /\b(top|tee|t-shirt|camisole|cami|tank|bandeau|crop)\b/i,
    subs: [
      { slug: 't-shirts', name: 'T-shirts and short sleeves', icon: TeeIcon, words: /\b(t-shirt|tee|cap[- ]sleeves?|short[- ]sleeves?)\b/i },
      { slug: 'sleeveless', name: 'Tank tops and sleeveless', icon: TankTopIcon, words: /\b(camisole|cami|tank|sleeveless|straps?|halter|bandeau|off[- ]shoulder|off the shoulders?)\b/i },
      { slug: 'long-sleeves', name: 'Long sleeves', icon: JumperIcon, words: /\b(long[- ]sleeves?|full sleeves|sweater|jumper)\b/i },
    ],
  },
  { slug: 'blouses', name: 'Blouses', icon: BlouseIcon, category: 'Tops', words: /\bblouses?\b/i },
  { slug: 'shirts', name: 'Shirts', icon: ShirtIcon, category: 'Tops', words: /(?<!t-)\bshirts?\b/i },
  {
    slug: 'skirts',
    name: 'Skirts',
    icon: SkirtIcon,
    category: 'Bottoms',
    words: /\bskirts?\b/i,
    subs: [
      { slug: 'mini', name: 'Mini skirts', icon: SkirtIcon, words: /\bmini\b/i },
      { slug: 'midi', name: 'Midi skirts', icon: SkirtIcon, words: /\b(midi|knee[- ]length)\b/i },
      { slug: 'maxi', name: 'Maxi skirts', icon: SkirtIcon, words: /\b(maxi|floor[- ]length|ankle[- ]length)\b/i },
    ],
  },
  { slug: 'shorts', name: 'Shorts', icon: ShortsIcon, category: 'Bottoms', words: /\bshorts\b/i },
  {
    slug: 'trousers',
    name: 'Trousers',
    icon: TrousersIcon,
    category: 'Bottoms',
    words: /\b(trousers|pants|slacks|culottes)\b/i,
    subs: [
      { slug: 'wide-leg', name: 'Wide leg', icon: TrousersIcon, words: /\b(wide|palazzo|culottes|flared?)\b/i },
      { slug: 'straight', name: 'Straight leg', icon: TrousersIcon, words: /\bstraight\b/i },
      { slug: 'tapered', name: 'Tapered and slim', icon: TrousersIcon, words: /\b(tapered|slim|skinny|cigarette)\b/i },
    ],
  },
  {
    slug: 'jeans',
    name: 'Jeans',
    icon: JeansIcon,
    category: 'Bottoms',
    words: /\b(jeans|denim)\b/i,
    subs: [
      { slug: 'wide-leg', name: 'Wide leg', icon: JeansIcon, words: /\b(wide|flared?|bootcut|baggy)\b/i },
      { slug: 'straight', name: 'Straight leg', icon: JeansIcon, words: /\bstraight\b/i },
      { slug: 'skinny', name: 'Skinny and slim', icon: JeansIcon, words: /\b(skinny|slim|tapered)\b/i },
    ],
  },
  { slug: 'dresses', name: 'Dresses', icon: DressIcon, category: 'Dresses', words: /\b(dress|dresses|gown|jumpsuit|playsuit)\b/i },
  { slug: 'jackets', name: 'Jackets', icon: JacketIcon, category: 'Outerwear', words: /\b(jacket|blazer|bomber|cape|cardigan)\b/i },
  { slug: 'coats', name: 'Coats', icon: CoatIcon, category: 'Outerwear', words: /\b(coat|trench|parka)\b/i },
  { slug: 'bags', name: 'Bags', icon: BagIcon, category: 'Accessories', words: /\b(bags?|pouch|purse|tote)\b/i },
]

/** Checked most specific first: Jeans before Trousers, a Blouse or a Shirt before a Top, a Coat before a Jacket */
const matchOrder = ['jeans', 'shorts', 'skirts', 'trousers', 'dresses', 'coats', 'jackets', 'blouses', 'shirts', 'tops', 'bags'].map(
  (slug) => patternKinds.find((k) => k.slug === slug)!,
)

/** Where a broad category goes when nothing in the words says more */
const fallback: Record<GarmentCategory, string> = { Tops: 'tops', Bottoms: 'trousers', Dresses: 'dresses', Outerwear: 'jackets', Accessories: 'bags' }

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

/** Which kind inside its kind a pattern is (T-shirts in Tops), from its name and then its description; null when nothing says */
export function subOf(g: Pick<Garment, 'category' | 'name' | 'description'>): PatternSub | null {
  const subs = kindOf(g).subs ?? []
  for (const text of [g.name, g.description ?? '']) {
    const hit = subs.find((x) => x.words.test(text))
    if (hit) return hit
  }
  return null
}

/** The link to a kind, a kind inside it, or all of Explore */
export const exploreHref = (kind?: PatternKind, sub?: PatternSub) =>
  kind ? `/explore?type=${kind.slug}${sub ? `&sub=${sub.slug}` : ''}` : '/explore'
