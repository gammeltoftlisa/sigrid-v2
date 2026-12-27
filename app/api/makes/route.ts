import { auth } from '@clerk/nextjs/server'

import { garmentIdSchema, makeSchema } from '@/lib/make-types'
import { listMakeStamps, readMake, saveMakeOnAccount } from '@/lib/makes-db'
import { rateLimit } from '@/lib/rate-limit'
import { TooMuchData } from '@/lib/sewing-db'

const allowed = async () => {
  const { userId } = await auth()
  if (!userId) return { refused: Response.json({ error: 'Log in first' }, { status: 401 }) }
  const limit = rateLimit(`makes:${userId}`, 120, 60_000)
  if (!limit.ok) return { refused: Response.json({ error: 'Too many requests' }, { status: 429, headers: { 'Retry-After': String(limit.retryAfter) } }) }
  return { userId }
}
const headers = { 'Cache-Control': 'no-store' }

/** Which finished projects the account has a record of; with ?garment=id, that one with its photo */
export async function GET(request: Request) {
  const { userId, refused } = await allowed()
  if (refused) return refused
  const garment = new URL(request.url).searchParams.get('garment')
  if (garment !== null && !garmentIdSchema.safeParse(garment).success) return Response.json({ error: 'That data isn’t valid' }, { status: 400 })
  try {
    return Response.json(garment === null ? await listMakeStamps(userId) : await readMake(userId, garment), { headers })
  } catch (error) {
    console.error('Could not read makes', error)
    return Response.json({ error: 'Could not read' }, { status: 502 })
  }
}

/** Saves one, and answers with what the account has now (null when it was deleted since) */
export async function PUT(request: Request) {
  const { userId, refused } = await allowed()
  if (refused) return refused
  const parsed = makeSchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) return Response.json({ error: 'That data isn’t valid' }, { status: 400 })
  try {
    return Response.json(await saveMakeOnAccount(userId, parsed.data), { headers })
  } catch (error) {
    if (error instanceof TooMuchData) return Response.json({ error: 'Too much saved data' }, { status: 413 })
    console.error('Could not save a make', error)
    return Response.json({ error: 'Could not save' }, { status: 502 })
  }
}
