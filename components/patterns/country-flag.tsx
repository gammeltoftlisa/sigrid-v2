import { DE, DK, FI, GB, NL, NO, SE } from 'country-flag-icons/react/1x1'
import { cn } from 'cn'

/** The flags Sigrid needs, one per country it delivers to: real SVG flags (country-flag-icons), never emoji */
const flags: Record<string, typeof SE> = { SE, DK, NO, FI, DE, NL, GB }

/**
 * A country's flag as a small circle at icon size (16px), with a hairline so white in a flag still
 * reads on white. Decorative: the country's name is always beside it.
 */
export function CountryFlag({ code, className }: { code: string; className?: string }) {
  const Flag = flags[code]
  if (!Flag) return null
  return (
    <span aria-hidden className={cn('inline-flex size-4 shrink-0 overflow-hidden rounded-full ring-1 ring-(--stroke)', className)}>
      <Flag className="size-full object-cover" />
    </span>
  )
}
