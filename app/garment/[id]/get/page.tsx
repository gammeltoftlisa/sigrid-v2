'use client'

import { Suspense, use } from 'react'

import { GetFlow } from '@/components/shop/get-wizard'
import { getGarmentById } from '@/lib/data'

/** Getting what a pattern takes, one thing at a time on one page (`?step=fabric`), then the checkout */
export default function GetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  return (
    <Suspense>
      <GetFlow garment={getGarmentById(id)} />
    </Suspense>
  )
}
