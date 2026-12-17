'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { IconShoppingBag } from '@tabler/icons-react'

import { CheckoutPayment, PayAction, PaymentFields } from '@/components/garment/checkout-form'
import { CheckoutDelivery, type DeliveryAddress } from '@/components/patterns/checkout-delivery'
import { CheckoutOrder, CheckoutSummary } from '@/components/patterns/checkout-summary'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { isConnected } from '@/lib/checkout'
import { getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { groupBag, useBag } from '@/lib/fabric/bag'
import { loadShoppingList } from '@/lib/shopping-list'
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
  // The pattern is in the order unless it's yours already or can't be sewn yet; it's paid here (Sigrid's own), and
  // free while payments are off in the beta
  const inOrder =
    !!garment && !!getCatalogItem(garment.id) && !!getGuideOutline(garment.id)?.steps.length && !purchases.garmentIds.includes(garment.id)
  const pattern = inOrder && garment ? { garment, price: paymentsEnabled ? garment.price : 0 } : undefined
  const sellable = !!pattern && pattern.price > 0
  const size = garment ? loadShoppingList(garment.id)?.size : undefined
  const groups = groupBag(bag)
  const parcels = groups.filter((g) => isConnected(g.sourceId))

  if (!mounted) return <PageContainer />

  const crumbs = garment
    ? [{ label: garment.name, href: `/garment/${garment.id}` }, { label: 'Checkout' }]
    : [{ label: 'Shop', href: '/fabric' }, { label: 'Checkout' }]

  if (!pattern && groups.length === 0) {
    return (
      <PageContainer>
        <PageHeader
          breadcrumbs={crumbs}
          title={
            <>
              Nothing to <em className="display-italic">check out</em>
            </>
          }
          compact
        />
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

  const page = (
    <div className="grid-12 md:items-start">
      <div className="flex flex-col gap-(--grid-gutter) md:col-span-7 lg:col-span-8">
        <CheckoutOrder pattern={pattern} groups={groups} />
        {parcels.length > 0 && (
          <Panel glass label="Delivery">
            <CheckoutDelivery value={address} onChange={changeAddress} />
          </Panel>
        )}
        {sellable && <PaymentFields />}
      </div>
      <div className="md:sticky md:top-(--rail-inset) md:col-span-5 lg:col-span-4">
        <CheckoutSummary
          pattern={pattern}
          groups={groups}
          action={
            sellable ? (
              <PayAction />
            ) : pattern ? (
              // Free: the pattern is yours as you start
              <Button
                size="lg"
                className="w-full"
                nativeButton={false}
                render={<Link href={`/garment/${pattern.garment.id}${size ? `?start=${size}` : ''}`} />}
              >
                Start sewing
              </Button>
            ) : undefined
          }
        />
      </div>
    </div>
  )

  return (
    <PageContainer>
      <PageHeader
        breadcrumbs={crumbs}
        title={
          <>
            Almost <em className="display-italic">yours</em>
          </>
        }
        compact
      />

      {/* What you go through on the left, top to bottom: your order, delivery when something is sent, payment.
          Where you decide on the right, in view: the summary, the total and Pay together. Phones: the same order */}
      {sellable && garment ? (
        <CheckoutPayment garmentId={garment.id} price={garment.price}>
          {page}
        </CheckoutPayment>
      ) : (
        page
      )}
    </PageContainer>
  )
}
