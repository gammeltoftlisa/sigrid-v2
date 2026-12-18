'use client'

import Link from 'next/link'
import { cn } from 'cn'
import { IconArrowRight } from '@tabler/icons-react'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { AddressLines } from '@/components/patterns/checkout-delivery'
import { CheckoutSummary } from '@/components/patterns/checkout-summary'
import { Panel } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { getGarmentById } from '@/lib/data'
import { DetailList } from '@/components/patterns/detail-list'
import { formatDay, type OrderView } from '@/lib/orders'

/**
 * One order, laid out like the checkout it came from, but led by what comes next. On the right (first on phones):
 * the patterns, ready to start, then the delivery address. On the left: the summary, as a receipt.
 *
 *   Your new pattern                     | Summary
 *   [photo] Toiletry Bag                 | Sigrid order number         #1002
 *   [      Start sewing  →       ]       |
 *                                        | Order date       18 December 2026
 *   Delivery address                     | Payment date     18 December 2026
 *   Anna Berg, Sömmargatan 4 …           | Digital
 *                                        | [img] Toiletry Bag         €8.00
 *                                        | Physical
 *                                        | Lamazi Fabrics
 *                                        | [img] Washed linen         €14.50
 *                                        | Total paid                €39.50
 */
export function OrderDetail({ order }: { order: OrderView }) {
  const paid = order.status === 'paid'
  const patterns = order.order.patterns
  const parcels = order.order.shops
  return (
    <div className="grid-12 md:items-start">
      {/* What comes next leads: first on phones, beside the summary from md */}
      <div className="flex flex-col gap-(--grid-gutter) md:order-last md:col-span-6 lg:col-span-5">
        {!paid && (
          <StatusMessage
            status={order.status === 'failed' ? 'error' : 'info'}
            title={order.status === 'failed' ? 'The payment didn’t go through' : 'Confirming your payment'}
          >
            {order.status === 'failed'
              ? 'Nothing was charged and nothing was ordered.'
              : 'Your bank is still confirming it. This page updates by itself, and nothing is ordered twice.'}
          </StatusMessage>
        )}
        {patterns.length > 0 && (
          // The way on from here: each new pattern large, with its photo and its own Start sewing
          <Panel glass label={patterns.length === 1 ? 'Your new pattern' : 'Your new patterns'}>
            <div className="flex flex-col gap-4">
              {patterns.map((p, n) => {
                const garment = getGarmentById(p.garmentId)
                return (
                  <div key={p.garmentId} className={cn('flex flex-col gap-4', n > 0 && 'divider-top pt-4')}>
                    <div className="flex items-center gap-3">
                      <GarmentImage
                        name={p.name}
                        photoSrc={garment?.photo}
                        sizes="80px"
                        className="relative size-20 shrink-0 overflow-hidden rounded-(--card-radius)"
                      />
                      <p className="title-sm min-w-0">{p.name}</p>
                    </div>
                    {/* The one main action on the page: the first pattern; any others are a step quieter */}
                    <Button
                      size="lg"
                      variant={n === 0 ? 'default' : 'outline'}
                      className="w-full"
                      disabled={!paid}
                      nativeButton={false}
                      render={<Link href={`/garment/${p.garmentId}?sew=1`} />}
                    >
                      Start sewing
                      <IconArrowRight data-icon="inline-end" />
                    </Button>
                  </div>
                )
              })}
            </div>
          </Panel>
        )}
        {parcels.length > 0 && order.address && (
          <Panel label="Delivery address">
            <AddressLines value={order.address} />
          </Panel>
        )}
      </div>
      <div className="md:col-span-6 lg:col-span-7">
        <CheckoutSummary
          order={order.order}
          country={order.address?.country}
          paid={paid}
          details={
            <DetailList
              items={[
                ...(order.number ? [{ label: 'Sigrid order number', value: `#${order.number}` }] : []),
                { label: 'Order date', value: formatDay(order.createdAt) },
                // Only once it's paid: until then the message above says where the payment stands
                ...(order.paidAt ? [{ label: 'Payment date', value: formatDay(order.paidAt) }] : []),
              ]}
            />
          }
        />
      </div>
    </div>
  )
}
