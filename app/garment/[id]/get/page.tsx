'use client'

import { use } from 'react'
import { redirect } from 'next/navigation'

import { GetStep } from '@/components/shop/get-wizard'
import { getGarmentById } from '@/lib/data'
import { REVIEW } from '@/lib/shopping-list'
import { checkoutHref } from '@/lib/checkout'

/** Getting what a pattern takes, one thing at a time, then the checkout (`?step=fabric`) */
export default function GetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ step?: string }> }) {
  const { id } = use(params)
  const { step } = use(searchParams)
  const garment = getGarmentById(id)
  // Past the last thing is the checkout, its own page
  if (step === REVIEW) redirect(checkoutHref(id))
  return <GetStep key={step} garment={garment} step={step ?? 'fabric'} />
}
