/**
 * The one checkout, for every purchase: a pattern, what the wizard found for it, or whatever is in the bag. Everything
 * is paid here, in one payment. Sigrid then orders each shop's part from that shop by hand (lib/server/orders.ts sends
 * the order, grouped by shop, to the orders address), so the shops are only who sends what.
 */

/** The checkout, for a pattern (and what's in the bag), or for the bag alone */
export const checkoutHref = (patternId?: string): string => (patternId ? `/checkout?pattern=${encodeURIComponent(patternId)}` : '/checkout')

/** One address to fill in the delivery fields with, from the address search (/api/address) */
export type AddressSuggestion = { id: string; line1: string; postcode: string; city: string; country: string }

// ─── Delivery, per shop ──────────────────────────────────────────────────────────────────────────────

export type ShippingMethod = { id: string; label: string; days: string; price: number }
export type ShopShipping = { methods: ShippingMethod[]; /** Standard delivery is free from this much, in euros */ freeOver?: number }

/**
 * What each shop charges to send, in euros. Placeholder figures until each shop's own are entered: a shop that
 * joins gets its own row here. A shop not listed gets `defaultShipping`.
 */
export const shopShipping: Record<string, ShopShipping> = {
  'merchant-mills': {
    freeOver: 60,
    methods: [
      { id: 'standard', label: 'Standard', days: '3–5 days', price: 5.9 },
      { id: 'express', label: 'Express', days: '1–2 days', price: 12.5 },
    ],
  },
  raystitch: {
    freeOver: 50,
    methods: [
      { id: 'standard', label: 'Standard', days: '3–5 days', price: 4.9 },
      { id: 'express', label: 'Express', days: '1–2 days', price: 9.9 },
    ],
  },
  lamazi: {
    freeOver: 45,
    methods: [{ id: 'standard', label: 'Standard', days: '4–6 days', price: 4.5 }],
  },
  'atelier-brunette': {
    freeOver: 80,
    methods: [
      { id: 'standard', label: 'Standard', days: '3–4 days', price: 6.9 },
      { id: 'express', label: 'Express', days: '1–2 days', price: 14.9 },
    ],
  },
  'selvedge-bolts': {
    freeOver: 40,
    methods: [{ id: 'standard', label: 'Standard', days: '3–5 days', price: 3.9 }],
  },
  fabworks: {
    freeOver: 35,
    methods: [
      { id: 'standard', label: 'Standard', days: '2–4 days', price: 3.5 },
      { id: 'express', label: 'Express', days: 'Next day', price: 7.9 },
    ],
  },
}

export const defaultShipping: ShopShipping = {
  freeOver: 50,
  methods: [
    { id: 'standard', label: 'Standard', days: '3–6 days', price: 4.9 },
    { id: 'express', label: 'Express', days: '1–3 days', price: 9.9 },
  ],
}

export const shippingFor = (sourceId: string) => shopShipping[sourceId] ?? defaultShipping

// ─── The order, priced ───────────────────────────────────────────────────────────────────────────────

/** One thing from a shop, priced in euros */
export type OrderItem = {
  listingId: string
  sourceId: string
  shop: string
  title: string
  detail?: string
  image?: string
  units: number
  unitEur: number
}

export type PricedShop = {
  sourceId: string
  shop: string
  items: OrderItem[]
  subtotal: number
  method: ShippingMethod
  /** What delivery costs after the free-delivery limit */
  shipping: number
  /** How much more makes standard delivery free; 0 once it is, null when the shop has no limit */
  toFree: number | null
}

/** A pattern in the order: Sigrid's own, priced from the catalogue */
export type OrderPattern = { garmentId: string; name: string; price: number }

export type PricedOrder = {
  patterns: OrderPattern[]
  shops: PricedShop[]
  total: number
}

const cents = (n: number) => Math.round(n * 100) / 100

/**
 * The whole order in euros, the same on the page and on the server: the patterns, each shop's things, and each
 * shop's delivery, free on standard delivery from its limit
 */
export function priceOrder(
  items: OrderItem[],
  choices: Record<string, string>,
  patterns: OrderPattern[] = [],
): PricedOrder {
  const byShop = new Map<string, OrderItem[]>()
  for (const item of items) byShop.set(item.sourceId, [...(byShop.get(item.sourceId) ?? []), item])
  const shops = [...byShop].map(([sourceId, list]): PricedShop => {
    const rules = shippingFor(sourceId)
    const method = rules.methods.find((m) => m.id === choices[sourceId]) ?? rules.methods[0]
    const subtotal = cents(list.reduce((n, i) => n + i.units * i.unitEur, 0))
    const free = rules.freeOver !== undefined && subtotal >= rules.freeOver
    const shipping = method.id === rules.methods[0].id && free ? 0 : method.price
    return {
      sourceId,
      shop: list[0].shop,
      items: list,
      subtotal,
      method,
      shipping,
      toFree: rules.freeOver === undefined ? null : Math.max(0, cents(rules.freeOver - subtotal)),
    }
  })
  const total = cents(patterns.reduce((n, p) => n + p.price, 0) + shops.reduce((n, s) => n + s.subtotal + s.shipping, 0))
  return { patterns, shops, total }
}

/** A shop's price in euros, rounded to the cent: what the checkout shows and charges */
export const unitInEur = (unitPrice: number, rate: number) => cents(unitPrice * rate)

// ─── VAT ─────────────────────────────────────────────────────────────────────────────────────────────

/**
 * Standard VAT by delivery country. Every price shown to a buyer already includes VAT (Swedish and EU law have
 * consumer prices shown with it), so the checkout only says how much of the total is VAT. Sold to consumers in the
 * EU, a pattern (digital) and goods take the rate of the buyer's country. Check the rates with an accountant
 * before going live; Stripe Tax can work them out once Sigrid is registered.
 */
export const vatRates: Record<string, number> = { SE: 0.25, DK: 0.25, NO: 0.25, FI: 0.255, DE: 0.19, NL: 0.21, GB: 0.2 }

/** How much of a VAT-inclusive total is VAT, in the delivery country */
export const vatIn = (total: number, country: string) => {
  const rate = vatRates[country] ?? vatRates.SE
  return cents(total - total / (1 + rate))
}
