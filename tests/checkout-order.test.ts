import { describe, expect, it } from 'vitest'

import { priceOrder, shippingFor, type OrderItem } from '@/lib/checkout'

const item = (sourceId: string, unitEur: number, units = 1): OrderItem => ({ listingId: `${sourceId}:${unitEur}`, sourceId, shop: sourceId, title: 'x', units, unitEur })

describe('pricing an order', () => {
  it('gives each shop its own delivery, and one total', () => {
    const order = priceOrder([item('lamazi', 10), item('fabworks', 5, 2)], {}, [{ garmentId: 'g', name: 'G', price: 8 }])
    expect(order.shops.map((s) => s.shipping)).toEqual([shippingFor('lamazi').methods[0].price, shippingFor('fabworks').methods[0].price])
    expect(order.total).toBeCloseTo(8 + 10 + 4.5 + 10 + 3.5)
  })

  it('makes standard delivery free from the shop’s limit, and says how far off it is', () => {
    const under = priceOrder([item('fabworks', 30)], {}).shops[0]
    expect(under.shipping).toBe(3.5)
    expect(under.toFree).toBe(5)
    const over = priceOrder([item('fabworks', 35)], {}).shops[0]
    expect(over.shipping).toBe(0)
    expect(over.toFree).toBe(0)
  })

  it('charges for express even over the limit, and ignores a method the shop doesn’t have', () => {
    expect(priceOrder([item('fabworks', 50)], { fabworks: 'express' }).shops[0].shipping).toBe(7.9)
    expect(priceOrder([item('lamazi', 10)], { lamazi: 'express' }).shops[0].method.id).toBe('standard')
  })
})

describe('an order with several patterns', () => {
  it('adds every pattern to the total, with or without things from the shops', () => {
    const two = [
      { garmentId: 'a', name: 'A', price: 8 },
      { garmentId: 'b', name: 'B', price: 12 },
    ]
    expect(priceOrder([], {}, two).total).toBe(20)
    expect(priceOrder([item('fabworks', 40)], {}, two).total).toBe(60)
  })
})

describe('an order put together in the wizard', () => {
  it('is settled only once every thing is chosen or skipped', async () => {
    const { unsettled } = await import('@/lib/shopping-list')
    const list = { garmentId: 'g', size: 'M' as const, items: ['fabric', 'zip', 'thread'], picks: { fabric: 'l1' }, skipped: ['zip'] }
    expect(unsettled(list)).toEqual(['thread'])
    expect(unsettled({ ...list, skipped: ['zip', 'thread'] })).toEqual([])
  })
})
