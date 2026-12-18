'use client'

import { use, useCallback, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { IconShoppingBag } from '@tabler/icons-react'

import { CheckoutPayment, PayAction, PaymentFields, SecureMark, type CheckoutRequest } from '@/components/garment/checkout-form'
import { AddressLines, checkAddress, CheckoutDelivery, CountryField, type DeliveryAddress } from '@/components/patterns/checkout-delivery'
import { CheckoutShipping, CheckoutSummary } from '@/components/patterns/checkout-summary'
import { PageContainer, PageHeader } from '@/components/patterns/page-header'
import { Panel } from '@/components/patterns/panel'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { useMounted } from '@/hooks/use-mounted'
import { usePurchases } from '@/hooks/use-purchases'
import { priceOrder, unitInEur, type OrderItem, type OrderPattern } from '@/lib/checkout'
import { getCatalogItem, getGarmentById, getGuideOutline } from '@/lib/data'
import { removeFromBag, useBag, type BagItem } from '@/lib/fabric/bag'
import { approxEur, formatMeters } from '@/lib/fabric/pricing'
import { useOpenOrder } from '@/lib/open-order'
import { removePatternFromBag, usePatternBag } from '@/lib/pattern-bag'
import { TEST_ORDER, TEST_ORDER_KEY, type OrderView } from '@/lib/orders'
import { useSavedAddress } from '@/lib/saved-address'
import { handleOf } from '@/lib/shop/href'
import { clearShoppingList, getStepHref, loadShoppingList, REVIEW } from '@/lib/shopping-list'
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

export default function CheckoutPage({ searchParams }: { searchParams: Promise<{ pattern?: string }> }) {
  const { pattern: patternId } = use(searchParams)
  const router = useRouter()
  const bag = useBag()
  const purchases = usePurchases()
  const mounted = useMounted()
  // The address from last time on this device, else the one saved on You, so it's filled in
  const saved = useSavedAddress()
  const [typed, setAddress] = useState<DeliveryAddress | null>(() => (complete(stored(ADDRESS_KEY, blankAddress)) ? stored(ADDRESS_KEY, blankAddress) : null))
  const address = typed ?? (saved.address && complete(saved.address) ? saved.address : stored(ADDRESS_KEY, blankAddress))
  // A saved address shows as lines to check; Change opens the fields
  const [editing, setEditAddress] = useState(false)
  const editAddress = editing || !complete(address)
  const changeAddress = (next: DeliveryAddress) => {
    setAddress(next)
    keep(ADDRESS_KEY, next)
  }

  // The pattern bought straight from its page, if any, then every pattern in the bag
  const garment = patternId ? getGarmentById(patternId) : null
  const bagPatterns = usePatternBag()
  // A pattern is in the order unless it's yours already or can't be sewn yet; Sigrid's own, and free while payments
  // are off in the beta
  const [leftOut, setLeftOut] = useState<string[]>([])
  const { order: openOrder, forget } = useOpenOrder()
  // One checkout for everything: the pattern bought from its page, the wizard's pattern, and the whole bag
  const patterns: OrderPattern[] = [...new Set([...(garment ? [garment.id] : []), ...(openOrder ? [openOrder.garmentId] : []), ...bagPatterns])]
    .map((id) => getGarmentById(id))
    .filter((g) => !!g && !!getCatalogItem(g.id) && !!getGuideOutline(g.id)?.steps.length && !purchases.garmentIds.includes(g.id) && !leftOut.includes(g.id))
    .map((g) => ({ garmentId: g!.id, name: g!.name, price: paymentsEnabled ? g!.price : 0 }))
  const inOrder = !!garment && patterns.some((p) => p.garmentId === garment.id)
  const owned = useCallback((id: string) => {
    removePatternFromBag(id)
    setLeftOut((l) => [...l, id])
  }, [])
  const size = garment ? loadShoppingList(garment.id)?.size : undefined
  const [shipping, setShipping] = useState<Record<string, string>>(() => stored(SHIPPING_KEY, {}))

  // Everything is paid here; a thing from a shop Sigrid can't read again (no product page) can't be ordered
  const orderable = bag.filter((b) => handleOf(b.listing.url))
  const order = priceOrder(orderable.map(toLine), shipping, patterns)
  const parcels = order.shops.length > 0
  const payable = paymentsEnabled && order.total > 0
  const request: CheckoutRequest = {
    garmentIds: patterns.map((p) => p.garmentId),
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

  const paid = (sessionId: string, orderId: string) => {
    // TEMP test checkout: the order page shows what would have been ordered; the bag and the wizard are left as they were
    if (orderId === TEST_ORDER) {
      const now = new Date().toISOString()
      const view: OrderView = { id: TEST_ORDER, status: 'paid', createdAt: now, paidAt: now, total: order.total, order, address: parcels ? address : null }
      sessionStorage.setItem(TEST_ORDER_KEY, JSON.stringify(view))
      return router.push(`/orders/${TEST_ORDER}?checkout_session=${TEST_ORDER}`)
    }
    // What was paid for leaves the bag, and the open order is closed
    for (const b of orderable) removeFromBag(b.listing.id)
    for (const p of patterns) {
      removePatternFromBag(p.garmentId)
      clearShoppingList(p.garmentId)
    }
    forget()
    // The order's own page asks Stripe once more, unlocks the patterns and says what happens next
    router.replace(`/orders/${orderId}?checkout_session=${sessionId}`)
  }

  if (!mounted) return <PageContainer />

  // Always a way back: to the order being put together in the wizard when there is one, else the pattern or the shop
  const building = openOrder ? getGarmentById(openOrder.garmentId) : null
  const crumbs = building
    ? [
        { label: building.name, href: `/garment/${building.id}` },
        { label: 'Your order', href: getStepHref(building.id, openOrder!.step !== REVIEW ? openOrder!.step : (openOrder!.items.at(-1) ?? REVIEW)) },
        { label: 'Checkout' },
      ]
    : garment
      ? [{ label: garment.name, href: `/garment/${garment.id}` }, { label: 'Checkout' }]
      : [{ label: 'Shop', href: '/fabric' }, { label: 'Checkout' }]

  if (!patterns.length && !parcels) {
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
  const page = (
    <div className="grid-12 md:items-start">
      <div className="md:sticky md:top-(--rail-inset) md:col-span-6 lg:col-span-7">
        <CheckoutSummary
          order={order}
          country={address.country}
          action={
            !payable && inOrder && garment ? (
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
                !editAddress && (
                  <Button variant="ghost" size="sm" onClick={() => setEditAddress(true)}>
                    Change
                  </Button>
                )
              }
            >
              {editAddress ? (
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
        <CheckoutPayment request={request} check={checkPage} country={address.country} address={parcels ? address : undefined} onPaid={paid} onOwned={owned}>
          {page}
        </CheckoutPayment>
      ) : (
        page
      )}
    </PageContainer>
  )
}
