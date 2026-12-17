'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { IconShoppingBag } from '@tabler/icons-react'

import { CheckoutForm } from '@/components/garment/checkout-form'
import { CheckoutDelivery, type DeliveryAddress } from '@/components/patterns/checkout-delivery'
import { CheckoutSummary } from '@/components/patterns/checkout-summary'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { isConnected } from '@/lib/checkout'
import { getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { groupBag, useBag } from '@/lib/fabric/bag'
import { paymentsEnabled } from '@/lib/payments'

const ADDRESS_KEY = 'sigrid_delivery_address'
const blankAddress: DeliveryAddress = { name: '', line1: '', postcode: '', city: '', country: 'SE' }

/**
 * The one checkout, for every purchase: a pattern (`?pattern=id`), what the wizard found for it, or whatever is in
 * the bag. Payment on one side (delivery first, only when something is sent), your order on the other.
 *
 *   Almost yours
 *   ┌ Delivery (only with a parcel) ┐  ┌ Your order ───────────┐
 *   ┌ Payment ──────────────────────┐  │ pattern, each shop… │
 *   │ card · waiver · [ Pay €8 ]    │  │ Total           €8  │
 *   └───────────────────────────────┘  └─────────────────────┘
 */
export default function CheckoutPage({ searchParams }: { searchParams: Promise<{ pattern?: string }> }) {
  const { pattern: patternId } = use(searchParams)
  const bag = useBag()
  const purchases = usePurchases()
  const mounted = useMounted()
  // The address from last time, so it's filled in; kept on this device only
  const [address, setAddress] = useState<DeliveryAddress>(() => {
    try {
      const saved = typeof window === 'undefined' ? null : localStorage.getItem(ADDRESS_KEY)
      return saved ? { ...blankAddress, ...(JSON.parse(saved) as Partial<DeliveryAddress>) } : blankAddress
    } catch {
      return blankAddress
    }
  })
  const changeAddress = (next: DeliveryAddress) => {
    setAddress(next)
    try {
      localStorage.setItem(ADDRESS_KEY, JSON.stringify(next))
    } catch {}
  }

  const garment = patternId ? getGarmentById(patternId) : null
  // Only a pattern that can be bought, and isn't yours already, is in the order
  const sellable = !!garment && paymentsEnabled && !!getCatalogItem(garment.id) && !!getGuideOutline(garment.id)?.steps.length && !purchases.garmentIds.includes(garment.id)
  const groups = groupBag(bag)
  const parcels = groups.filter((g) => isConnected(g.sourceId))

  if (!mounted) return <PageContainer />

  const crumbs = garment ? [{ label: garment.name, href: `/garment/${garment.id}` }, { label: 'Checkout' }] : [{ label: 'Shop', href: '/fabric' }, { label: 'Checkout' }]

  if (!sellable && groups.length === 0) {
    return (
      <PageContainer>
        <PageHeader breadcrumbs={crumbs} title={<>Nothing to <em className="display-italic">check out</em></>} compact />
        <div className="grid-12">
          <div className="col-center">
            <Panel label="Your bag">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconShoppingBag />
                  </EmptyMedia>
                  <EmptyTitle>Your bag is empty</EmptyTitle>
                  <EmptyDescription>Add fabric, thread or a pattern and it comes here to pay.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" nativeButton={false} render={<Link href="/fabric" />}>
                    Go to the shop
                  </Button>
                </EmptyContent>
              </Empty>
            </Panel>
          </div>
        </div>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      <PageHeader breadcrumbs={crumbs} title={<>Almost <em className="display-italic">yours</em></>} compact />

      <div className="grid-12 md:items-start">
        {/* Your order: first on phones, beside the payment from md, and it stays in view */}
        <div className="md:sticky md:top-(--rail-inset) md:order-last md:col-span-5 lg:col-span-4 lg:col-start-9">
          <CheckoutSummary pattern={sellable && garment ? { garment, price: garment.price } : undefined} groups={groups} />
        </div>

        <div className="flex flex-col gap-(--grid-gutter) md:col-span-7 lg:col-span-6">
          {/* Only with something to send: a pattern is a PDF. Paying for a shop's things here comes with the order backend */}
          {parcels.length > 0 && (
            <Panel glass label="Delivery">
              <CheckoutDelivery value={address} onChange={changeAddress} />
            </Panel>
          )}

          {sellable && garment ? (
            <CheckoutForm garmentId={garment.id} price={garment.price} />
          ) : (
            <Panel glass label="Payment">
              <StatusMessage status="info" title="Nothing to pay at Sigrid yet">
                The shops in your order don’t take orders through Sigrid yet, so you finish at each one from Your order. Your bag stays here until you empty it.
              </StatusMessage>
            </Panel>
          )}
        </div>
      </div>
    </PageContainer>
  )
}
