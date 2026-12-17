import { redirect } from 'next/navigation'

import { checkoutHref } from '@/lib/checkout'

/** The pattern's old checkout: every purchase now goes through the one checkout */
export default async function PatternCheckout({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  redirect(checkoutHref(id))
}
