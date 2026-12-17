'use client'

import { use } from 'react'

import { GetReview, GetStep } from '@/components/shop/get-wizard'
import { getGarmentById } from '@/lib/data'
import { REVIEW } from '@/lib/shopping-list'

/** Getting what a pattern takes, one thing at a time, then your order (`?step=fabric`, `?step=review`) */
export default function GetPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ step?: string }> }) {
  const { id } = use(params)
  const { step } = use(searchParams)
  const garment = getGarmentById(id)
  return step === REVIEW ? <GetReview garment={garment} /> : <GetStep key={step} garment={garment} step={step ?? 'fabric'} />
}
