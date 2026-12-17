import { auth } from '@clerk/nextjs/server'
import { z } from 'zod'

import type { AddressSuggestion } from '@/lib/checkout'
import { limitShared } from '@/lib/server/rate-limit'
import { errorMessage, logEvent } from '@/lib/server/log'

const countryNames: Record<string, string> = {
  SE: 'Sweden',
  DK: 'Denmark',
  NO: 'Norway',
  FI: 'Finland',
  DE: 'Germany',
  NL: 'Netherlands',
  GB: 'United Kingdom',
}

const query = z.object({ q: z.string().trim().min(3).max(120), country: z.string().length(2) })

const photon = z.object({
  features: z.array(
    z.object({
      properties: z.looseObject({
        osm_id: z.number().optional(),
        name: z.string().optional(),
        street: z.string().optional(),
        housenumber: z.string().optional(),
        postcode: z.string().optional(),
        city: z.string().optional(),
        town: z.string().optional(),
        village: z.string().optional(),
        countrycode: z.string().optional(),
      }),
    }),
  ),
})

/**
 * Addresses that match what's typed, in the chosen country, from Photon (OpenStreetMap's open address search, free and
 * without a key). Asked from here, so the page only talks to Sigrid; what's typed is sent on, nothing about who typed
 * it. Light use only: one request per pause in typing, counted per account.
 */
export async function GET(request: Request) {
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401 })
  const parsed = query.safeParse(Object.fromEntries(new URL(request.url).searchParams))
  if (!parsed.success) return Response.json({ suggestions: [] })
  const limited = await limitShared(`address:${userId}`, 60, 60_000)
  if (!limited.ok) return Response.json({ suggestions: [] }, { status: 429 })

  const { q, country } = parsed.data
  try {
    // The country's name in the query keeps matches in it; houses first, streets when no number is typed yet
    const params = new URLSearchParams({ q: `${q}, ${countryNames[country] ?? country}`, limit: '15', lang: 'en' })
    params.append('layer', 'house')
    params.append('layer', 'street')
    const url = `https://photon.komoot.io/api/?${params}`
    const res = await fetch(url, {
      headers: { 'User-Agent': 'Sigrid/1.0 (address search)' },
      signal: AbortSignal.timeout(4000),
      next: { revalidate: 86_400 },
    })
    if (!res.ok) throw new Error(`Photon ${res.status}`)
    const data = photon.parse(await res.json())
    const seen = new Set<string>()
    const suggestions: AddressSuggestion[] = []
    for (const { properties: p } of data.features) {
      const city = p.city ?? p.town ?? p.village
      const street = p.street ?? p.name
      if (p.countrycode?.toUpperCase() !== country || !street || !city || !p.postcode) continue
      const line1 = p.housenumber ? `${street} ${p.housenumber}` : street
      const key = `${line1}|${p.postcode}`
      if (seen.has(key)) continue
      seen.add(key)
      suggestions.push({ id: String(p.osm_id ?? key), line1, postcode: p.postcode, city, country })
      if (suggestions.length === 5) break
    }
    return Response.json({ suggestions }, { headers: { 'Cache-Control': 'private, max-age=300' } })
  } catch (error) {
    // The fields still work by hand; the page says nothing about it
    logEvent('warn', 'address.search', { error: errorMessage(error) })
    return Response.json({ suggestions: [] })
  }
}
