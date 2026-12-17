'use client'

import { use, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconCircleCheck, IconShoppingBag } from '@tabler/icons-react'

import { CheckoutPayment, PayAction, PaymentFields, SecureMark, type CheckoutRequest } from '@/components/garment/checkout-form'
import { AddressLines, checkAddress, CheckoutDelivery, CountryField, type DeliveryAddress } from '@/components/patterns/checkout-delivery'
import { CheckoutShipping, CheckoutSummary } from '@/components/patterns/checkout-summary'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { priceOrder, unitInEur, type OrderItem } from '@/lib/checkout'
import { getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { removeFromBag, useBag, type BagItem } from '@/lib/fabric/bag'
import { approxEur, formatMeters } from '@/lib/fabric/pricing'
import { useOpenOrder } from '@/lib/open-order'
import { handleOf } from '@/lib/shop/href'
import { clearShoppingList, loadShoppingList } from '@/lib/shopping-list'
import { paymentsEnabled } from '@/lib/payments'

const ADDRESS_KEY = 'sigrid_delivery_address'
const SHIPPING_KEY = 'sigrid_delivery_methods'
const blankAddress: DeliveryAddress = { name: '', line1: '', postcode: '', city: '', country: 'SE' }

function stored<T>(key: string, fallback: T): T {
  try {
    const saved = typeof window === 'undefined' ? null : localStorage.getItem(key)
    return saved ? { ...fallback, ...(JSON.parse(saved) as Partial<T>) } : fallback
  } catch {
    return fallback
  }
}
const keep = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {}
}

const complete = (a: DeliveryAddress) => Object.keys(checkAddress(a)).length === 0

/** A thing in the bag as an order line, priced as the server will price it */
const toLine = (b: BagItem): OrderItem => ({
  listingId: b.listing.id,
  sourceId: b.listing.sourceId,
  shop: b.listing.sourceName,
  title: b.listing.variant ? `${b.listing.title}, ${b.listing.variant}` : b.listing.title,
  image: b.listing.image,
  units: b.units,
  unitEur: unitInEur(b.listing.unitPrice, approxEur(1, b.listing.currency)),
  detail: b.listing.unitMeters ? formatMeters(b.units * b.listing.unitMeters) : b.units > 1 ? `${b.units} of these` : undefined,
})

export default function CheckoutPage({ searchParams }: { searchParams: Promise<{ pattern?: string; placed?: string }> }) {
  const { pattern: patternId, placed } = use(searchParams)
  const router = useRouter()
  const bag = useBag()
  const purchases = usePurchases()
  const mounted = useMounted()
  // The address from last time, so it's filled in; kept on this device only
  const [address, setAddress] = useState<DeliveryAddress>(() => stored(ADDRESS_KEY, blankAddress))
  // A saved address shows as lines to check; Change opens the fields
  const [editAddress, setEditAddress] = useState(() => !complete(stored(ADDRESS_KEY, blankAddress)))
  const changeAddress = (next: DeliveryAddress) => {
    setAddress(next)
    keep(ADDRESS_KEY, next)
  }

  const garment = patternId ? getGarmentById(patternId) : null
  // The pattern is in the order unless it's yours already or can't be sewn yet; it's Sigrid's own, and free while
  // payments are off in the beta
  const inOrder =
    !!garment && !!getCatalogItem(garment.id) && !!getGuideOutline(garment.id)?.steps.length && !purchases.garmentIds.includes(garment.id)
  const size = garment ? loadShoppingList(garment.id)?.size : undefined
  const [shipping, setShipping] = useState<Record<string, string>>(() => stored(SHIPPING_KEY, {}))
  const { forget } = useOpenOrder()

  // Everything is paid here; a thing from a shop Sigrid can't read again (no product page) can't be ordered
  const orderable = bag.filter((b) => handleOf(b.listing.url))
  const order = priceOrder(
    orderable.map(toLine),
    shipping,
    inOrder && garment ? { garmentId: garment.id, name: garment.name, price: paymentsEnabled ? garment.price : 0 } : undefined,
  )
  const parcels = order.shops.length > 0
  const payable = paymentsEnabled && order.total > 0
  const request: CheckoutRequest = {
    garmentId: order.pattern ? garment?.id : undefined,
    items: orderable.map((b) => ({
      sourceId: b.listing.sourceId,
      handle: handleOf(b.listing.url)!,
      variantId: b.listing.checkout.kind === 'shopify-cart' ? b.listing.checkout.variantId : undefined,
      units: b.units,
    })),
    shipping: Object.fromEntries(order.shops.map((s) => [s.sourceId, s.method.id])),
  }

  const choose = (sourceId: string, methodId: string) => {
    const next = { ...shipping, [sourceId]: methodId }
    setShipping(next)
    keep(SHIPPING_KEY, next)
  }

  // After Pay is pressed with the address incomplete, each field says what it needs
  const [showErrors, setShowErrors] = useState(false)
  const addressErrors = parcels ? checkAddress(address) : {}
  const checkPage = (show: boolean) => {
    const wrong = Object.keys(addressErrors).length > 0
    if (show && wrong) {
      setShowErrors(true)
      setEditAddress(true)
    }
    return wrong ? 'Check the delivery address above.' : null
  }

  const paid = (sessionId: string) => {
    // What was paid for leaves the bag, and the open order is closed
    for (const b of orderable) removeFromBag(b.listing.id)
    if (garment) clearShoppingList(garment.id)
    forget()
    // With a pattern, its page asks Stripe once more, unlocks it and opens the size choice
    if (order.pattern && garment) router.replace(`/garment/${garment.id}?checkout_session=${sessionId}`)
    else router.replace(`/checkout?placed=${sessionId}`)
  }

  if (!mounted) return <PageContainer />

  const crumbs = garment
    ? [{ label: garment.name, href: `/garment/${garment.id}` }, { label: 'Checkout' }]
    : [{ label: 'Shop', href: '/fabric' }, { label: 'Checkout' }]

  if (placed) {
    return (
      <PageContainer>
        <PageHeader
          title={
            <>
              Thank you, it’s <em className="display-italic">ordered</em>
            </>
          }
          compact
        />
        <div className="grid-12">
          <div className="col-center">
            <Panel label="Your order">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <IconCircleCheck />
                  </EmptyMedia>
                  <EmptyTitle>Paid and on its way to the shops</EmptyTitle>
                  <EmptyDescription>Each shop sends its own parcel to the address you gave. Your receipt is in your email.</EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  <Button variant="outline" nativeButton={false} render={<Link href="/home" />}>
                    Go home
                  </Button>
                </EmptyContent>
              </Empty>
            </Panel>
          </div>
        </div>
      </PageContainer>
    )
  }

  if (!order.pattern && !parcels) {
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

  // Your order on the left, staying in view: every thing, each shop's delivery, the total. On the right, one panel
  // to go through top to bottom: where it goes, how it's sent, how you pay, then Pay. Phones: the order first.
  const editing = editAddress
  const page = (
    <div className="grid-12 md:items-start">
      <div className="md:sticky md:top-(--rail-inset) md:col-span-6 lg:col-span-7">
        <CheckoutSummary
          order={order}
          garment={garment ?? undefined}
          country={address.country}
          action={
            !payable && order.pattern && garment ? (
              // Free: the pattern is yours as you start
              <Button
                size="lg"
                className="w-full"
                nativeButton={false}
                render={<Link href={`/garment/${garment.id}${size ? `?start=${size}` : ''}`} />}
              >
                Start sewing
              </Button>
            ) : undefined
          }
        />
      </div>
      {payable && (
        <div className="flex flex-col gap-(--grid-gutter) md:col-span-6 lg:col-span-5">
          {parcels && (
            <Panel
              glass
              label="Delivery address"
              meta={
                !editing && (
                  <Button variant="ghost" size="sm" onClick={() => setEditAddress(true)}>
                    Change
                  </Button>
                )
              }
            >
              {editing ? (
                <CheckoutDelivery value={address} onChange={changeAddress} errors={showErrors ? addressErrors : undefined} />
              ) : (
                <AddressLines value={address} />
              )}
            </Panel>
          )}
          {parcels && (
            <Panel glass label="Delivery">
              <CheckoutShipping order={order} onChoose={choose} />
            </Panel>
          )}
          <Panel glass label="Payment" meta={<SecureMark />}>
            <div className="flex flex-col gap-4">
              {/* With nothing to send, the country is asked here: for the card, and VAT */}
              {!parcels && (
                <CountryField
                  value={address.country}
                  onChange={(country) => changeAddress({ ...address, country })}
                  tip="Where you live. VAT follows it."
                />
              )}
              <PaymentFields />
              <PayAction />
            </div>
          </Panel>
        </div>
      )}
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

      {payable ? (
        <CheckoutPayment request={request} check={checkPage} country={address.country} address={parcels ? address : undefined} onPaid={paid}>
          {page}
        </CheckoutPayment>
      ) : (
        page
      )}
    </PageContainer>
  )
}
