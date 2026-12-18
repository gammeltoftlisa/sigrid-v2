'use client'

import Link from 'next/link'

import { GarmentImage } from '@/components/garment/GarmentImage'
import { AddressLines } from '@/components/patterns/checkout-delivery'
import { CheckoutSummary } from '@/components/patterns/checkout-summary'
import { Panel, PanelRow } from '@/components/patterns/panel'
import { StatusMessage } from '@/components/patterns/status-message'
import { Button } from '@/components/ui/button'
import { getGarmentById } from '@/lib/data'
import { DetailList } from '@/components/patterns/detail-list'
import { formatDay, type OrderView } from '@/lib/orders'

/**
 * One order, laid out like the checkout it came from, but led by what comes next. On the right (first on phones):
 * the patterns, ready to start, then the delivery address. On the left: the summary, as a receipt.
 *
 *   Your pattern                         | Summary
 *   [img] Toiletry Bag  [Start sewing]   | Order number                #1002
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
          <Panel glass label={patterns.length === 1 ? 'Your pattern' : 'Your patterns'}>
            <div className="flex flex-col">
              {patterns.map((p, n) => {
                const garment = getGarmentById(p.garmentId)
                return (
                  <PanelRow
                    key={p.garmentId}
                    leading={
                      <GarmentImage
                        name={p.name}
                        photoSrc={garment?.photo}
                        sizes="40px"
                        className="relative size-10 shrink-0 overflow-hidden rounded-(--thumb-radius)"
                      />
                    }
                    title={p.name}
                    trailing={
                      // The one main action on the page: start the first pattern; any others are a step quieter
                      <Button size="sm" variant={n === 0 ? 'default' : 'outline'} disabled={!paid} nativeButton={false} render={<Link href={`/garment/${p.garmentId}`} />}>
                        Start sewing
                      </Button>
                    }
                  />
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
                { label: 'Order number', value: order.number ? `#${order.number}` : 'Given once paid' },
                { label: 'Order date', value: formatDay(order.createdAt) },
                { label: 'Payment date', value: order.paidAt ? formatDay(order.paidAt) : order.status === 'failed' ? 'Not paid' : 'Being confirmed' },
              ]}
            />
          }
        />
      </div>
    </div>
  )
}
