'use client'

import { use } from 'react'

import { ShopPage } from '@/components/shop/shop-page'

type Params = Record<string, string | string[] | undefined>

/** The whole store. What a pattern needs is got through its own wizard, never here. */
export default function FabricPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = use(searchParams)
  return <ShopPage params={params} />
}
