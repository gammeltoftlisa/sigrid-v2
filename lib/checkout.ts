/**
 * The one checkout, for every purchase: a pattern, what the wizard found for it, or whatever is in the bag.
 *
 * A shop's things are paid here, delivered to the address given here, only once that shop takes orders through
 * Sigrid (its products ordered through its own API, its share paid out by Sigrid). Until then its things are
 * finished at the shop, and the checkout says so. None is connected yet: that backend is its own project.
 */
export const connectedShops: ReadonlySet<string> = new Set<string>()

export const isConnected = (sourceId: string) => connectedShops.has(sourceId)

/** The checkout, for a pattern (and what's in the bag), or for the bag alone */
export const checkoutHref = (patternId?: string) => (patternId ? `/checkout?pattern=${encodeURIComponent(patternId)}` : '/checkout')
