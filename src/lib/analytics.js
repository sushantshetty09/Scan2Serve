import { dayKey, toDate } from './format'

/**
 * Build hotel KPIs from orders, daily scan docs and feedback.
 * @param {{ orders: object[], scans: {id: string, scans: number}[], feedback: object[], days: number }} input
 */
export const buildHotelAnalytics = ({ orders, scans, feedback, days }) => {
  const billable = orders.filter((o) => o.status !== 'cancelled')
  const revenue = billable.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const totalScans = scans.reduce((sum, s) => sum + (Number(s.scans) || 0), 0)

  const series = buildDailySeries(days, billable, scans)
  const topItems = buildTopItems(billable)
  const ratings = feedback.map((f) => Number(f.rating)).filter((r) => r >= 1 && r <= 5)

  return {
    orderCount: billable.length,
    cancelledCount: orders.length - billable.length,
    revenue,
    averageOrderValue: billable.length ? revenue / billable.length : 0,
    totalScans,
    conversionRate: totalScans ? Math.min(100, (billable.length / totalScans) * 100) : 0,
    averageRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0,
    ratingCount: ratings.length,
    series,
    topItems,
    peakHour: buildPeakHour(billable)
  }
}

const buildDailySeries = (days, orders, scans) => {
  const buckets = new Map()
  for (let i = days - 1; i >= 0; i -= 1) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    buckets.set(dayKey(date), { day: dayKey(date), orders: 0, revenue: 0, scans: 0 })
  }
  orders.forEach((o) => {
    const date = toDate(o.createdAt)
    const bucket = date && buckets.get(dayKey(date))
    if (bucket) {
      bucket.orders += 1
      bucket.revenue += Number(o.total) || 0
    }
  })
  scans.forEach((s) => {
    const bucket = buckets.get(s.id)
    if (bucket) bucket.scans += Number(s.scans) || 0
  })
  return [...buckets.values()]
}

const buildTopItems = (orders, limit = 5) => {
  const counts = new Map()
  orders.forEach((o) => {
    ;(o.items || []).forEach((line) => {
      const prev = counts.get(line.name) || { name: line.name, quantity: 0, revenue: 0 }
      counts.set(line.name, {
        ...prev,
        quantity: prev.quantity + (Number(line.quantity) || 0),
        revenue: prev.revenue + (Number(line.price) || 0) * (Number(line.quantity) || 0)
      })
    })
  })
  return [...counts.values()].sort((a, b) => b.quantity - a.quantity).slice(0, limit)
}

const buildPeakHour = (orders) => {
  if (orders.length === 0) return null
  const hours = new Array(24).fill(0)
  orders.forEach((o) => {
    const date = toDate(o.createdAt)
    if (date) hours[date.getHours()] += 1
  })
  const peak = hours.indexOf(Math.max(...hours))
  return `${String(peak).padStart(2, '0')}:00–${String((peak + 1) % 24).padStart(2, '0')}:00`
}

/**
 * Cart helpers. Cart lines: { itemId, name, price, quantity, isVeg }.
 */
export const cartTotal = (lines) =>
  lines.reduce((sum, l) => sum + (Number(l.price) || 0) * (Number(l.quantity) || 0), 0)

export const cartCount = (lines) => lines.reduce((sum, l) => sum + (Number(l.quantity) || 0), 0)

export const updateCartLine = (lines, item, delta) => {
  const existing = lines.find((l) => l.itemId === item.itemId)
  if (!existing) {
    return delta > 0 ? [...lines, { ...item, quantity: delta }] : lines
  }
  const quantity = existing.quantity + delta
  return quantity <= 0
    ? lines.filter((l) => l.itemId !== item.itemId)
    : lines.map((l) => (l.itemId === item.itemId ? { ...l, quantity } : l))
}
