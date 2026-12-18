import { auth } from '@clerk/nextjs/server'

import { resetPurchases } from '@/lib/server/dev-test'

/** Dev only: undoes every purchase of the logged-in account, so the whole way to buying can be tried again */
export async function POST() {
  if (process.env.NODE_ENV !== 'development') return new Response(null, { status: 404 })
  const { userId } = await auth()
  if (!userId) return Response.json({ error: 'Log in first' }, { status: 401 })
  return Response.json({ garmentIds: await resetPurchases(userId) })
}
