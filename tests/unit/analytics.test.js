import { describe, expect, test } from 'vitest'
import { buildHotelAnalytics, cartCount, cartTotal, updateCartLine } from '../../src/lib/analytics'
import { dayKey } from '../../src/lib/format'

const at = (daysBack, hour = 12) => {
  const d = new Date()
  d.setDate(d.getDate() - daysBack)
  d.setHours(hour, 0, 0, 0)
  return { toDate: () => d }
}

const order = (overrides) => ({
  status: 'served',
  total: 100,
  createdAt: at(0),
  items: [{ name: 'Paneer Tikka', price: 100, quantity: 1 }],
  ...overrides
})

describe('buildHotelAnalytics', () => {
  test('excludes cancelled orders from revenue and counts them separately', () => {
    const result = buildHotelAnalytics({
      orders: [order({ total: 200 }), order({ total: 300, status: 'cancelled' })],
      scans: [],
      feedback: [],
      days: 7
    })
    expect(result.revenue).toBe(200)
    expect(result.orderCount).toBe(1)
    expect(result.cancelledCount).toBe(1)
    expect(result.averageOrderValue).toBe(200)
  })

  test('returns zeros for an empty period without dividing by zero', () => {
    const result = buildHotelAnalytics({ orders: [], scans: [], feedback: [], days: 7 })
    expect(result).toMatchObject({ revenue: 0, averageOrderValue: 0, conversionRate: 0, averageRating: 0, peakHour: null })
    expect(result.series).toHaveLength(7)
    expect(result.topItems).toEqual([])
  })

  test('builds one bucket per day and places orders and scans in the right day', () => {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const result = buildHotelAnalytics({
      orders: [order({ createdAt: at(1), total: 50 }), order({ createdAt: at(0), total: 70 }), order({ createdAt: at(30) })],
      scans: [{ id: dayKey(yesterday), scans: 4 }, { id: '1999-01-01', scans: 99 }],
      feedback: [],
      days: 7
    })
    const last = result.series[result.series.length - 1]
    const prev = result.series[result.series.length - 2]
    expect(last).toMatchObject({ day: dayKey(new Date()), orders: 1, revenue: 70 })
    expect(prev).toMatchObject({ orders: 1, revenue: 50, scans: 4 })
  })

  test('computes conversion, capped at 100%', () => {
    const result = buildHotelAnalytics({
      orders: [order(), order(), order()],
      scans: [{ id: dayKey(new Date()), scans: 2 }],
      feedback: [],
      days: 7
    })
    expect(result.totalScans).toBe(2)
    expect(result.conversionRate).toBe(100)
  })

  test('ranks best sellers by quantity and sums their revenue', () => {
    const result = buildHotelAnalytics({
      orders: [
        order({ items: [{ name: 'Dosa', price: 60, quantity: 3 }, { name: 'Tea', price: 20, quantity: 1 }] }),
        order({ items: [{ name: 'Tea', price: 20, quantity: 5 }] })
      ],
      scans: [],
      feedback: [],
      days: 7
    })
    expect(result.topItems[0]).toEqual({ name: 'Tea', quantity: 6, revenue: 120 })
    expect(result.topItems[1]).toEqual({ name: 'Dosa', quantity: 3, revenue: 180 })
  })

  test('averages only valid ratings', () => {
    const result = buildHotelAnalytics({
      orders: [],
      scans: [],
      feedback: [{ rating: 5 }, { rating: 3 }, { rating: 0 }, { rating: 9 }],
      days: 7
    })
    expect(result.ratingCount).toBe(2)
    expect(result.averageRating).toBe(4)
  })

  test('reports the busiest hour', () => {
    const result = buildHotelAnalytics({
      orders: [order({ createdAt: at(0, 13) }), order({ createdAt: at(0, 13) }), order({ createdAt: at(0, 20) })],
      scans: [],
      feedback: [],
      days: 7
    })
    expect(result.peakHour).toBe('13:00–14:00')
  })
})

describe('cart helpers', () => {
  const tea = { itemId: 't', name: 'Tea', price: 20, isVeg: true }
  const dosa = { itemId: 'd', name: 'Dosa', price: 60, isVeg: true }

  test('adds a new line with the given quantity', () => {
    expect(updateCartLine([], tea, 1)).toEqual([{ ...tea, quantity: 1 }])
  })

  test('ignores removing an item that is not in the cart', () => {
    const cart = [{ ...dosa, quantity: 1 }]
    expect(updateCartLine(cart, tea, -1)).toBe(cart)
  })

  test('increments and decrements without mutating the original cart', () => {
    const cart = [{ ...tea, quantity: 1 }]
    const more = updateCartLine(cart, tea, 2)
    expect(more[0].quantity).toBe(3)
    expect(cart[0].quantity).toBe(1)
  })

  test('removes the line when quantity reaches zero', () => {
    expect(updateCartLine([{ ...tea, quantity: 1 }, { ...dosa, quantity: 1 }], tea, -1)).toEqual([{ ...dosa, quantity: 1 }])
  })

  test('totals and counts lines', () => {
    const cart = [{ ...tea, quantity: 3 }, { ...dosa, quantity: 2 }]
    expect(cartTotal(cart)).toBe(180)
    expect(cartCount(cart)).toBe(5)
    expect(cartTotal([])).toBe(0)
  })
})
