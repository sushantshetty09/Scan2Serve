import React, { useEffect, useState } from 'react'
import { feedbackService, orderService, statsService } from '../../../firebase/services'
import { buildHotelAnalytics } from '../../../lib/analytics'
import { errorMessage, formatPrice } from '../../../lib/format'
import SectionHeader from '../../../components/SectionHeader'

const RANGES = [7, 30]

const Kpi = ({ label, value, hint, index = 0 }) => (
  <div style={{ '--i': index }} className="card card-hover animate-stagger !p-5">
    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">{label}</p>
    <p className="mt-2 font-display text-3xl font-bold text-ink">{value}</p>
    {hint && <p className="mt-1 text-xs text-gray-500">{hint}</p>}
  </div>
)

const DailyBars = ({ series, field, format }) => {
  const max = Math.max(1, ...series.map((d) => d[field]))
  return (
    <div className="flex h-48 items-end gap-1 border-b border-gray-300" role="img" aria-label={`Daily ${field}`}>
      {series.map((d, i) => (
        <div key={`${field}-${d.day}`} className="group relative flex h-full flex-1 flex-col items-center justify-end">
          <div
            className="w-full origin-bottom animate-grow rounded-t-md bg-saffron transition-colors duration-200 group-hover:bg-brand-600"
            style={{ height: `${(d[field] / max) * 100}%`, minHeight: d[field] ? 2 : 0, '--i': Math.min(i, 30) }}
          />
          <span className="pointer-events-none absolute -top-7 z-10 translate-y-1 whitespace-nowrap rounded-md bg-ink px-2 py-0.5 text-xs text-cream opacity-0 transition-[opacity,transform] duration-200 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100">
            {d.day.slice(5)}: {format(d[field])}
          </span>
        </div>
      ))}
    </div>
  )
}

const AnalyticsTab = ({ hotelId }) => {
  const [days, setDays] = useState(7)
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [metric, setMetric] = useState('revenue')

  useEffect(() => {
    let cancelled = false
    setData(null)
    setError('')
    Promise.all([
      orderService.getOrdersSince(hotelId, days),
      statsService.getDailyScans(hotelId, days),
      feedbackService.getRecent(hotelId, 200)
    ])
      .then(([orders, scans, feedback]) => {
        if (!cancelled) setData(buildHotelAnalytics({ orders, scans, feedback, days }))
      })
      .catch((err) => !cancelled && setError(errorMessage(err)))
    return () => { cancelled = true }
  }, [hotelId, days])

  const formatMetric = metric === 'revenue' ? formatPrice : (v) => String(v)

  return (
    <div className="space-y-6">
      <SectionHeader title="Analytics" description="Revenue excludes cancelled orders. Scans count one visit per guest per day.">
        <div className="inline-flex rounded-xl border border-gray-200 bg-cream p-1" role="group" aria-label="Date range">
          {RANGES.map((r) => (
            <button key={r} onClick={() => setDays(r)} aria-pressed={days === r}
              className={`rounded-lg px-3.5 py-1.5 text-sm font-semibold transition-colors ${days === r ? 'bg-ink text-cream' : 'text-gray-600 hover:text-ink'}`}>
              Last {r} days
            </button>
          ))}
        </div>
      </SectionHeader>

      {error && <div className="card border-brand-200 bg-brand-50 text-brand-800" role="alert">{error}</div>}
      {!data && !error && <div className="skeleton h-64 w-full" />}

      {data && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Kpi label="Revenue" value={formatPrice(data.revenue)} hint={`${data.cancelledCount} cancelled orders excluded`} />
            <Kpi index={1} label="Orders" value={data.orderCount} hint={`Avg ${formatPrice(data.averageOrderValue)}`} />
            <Kpi index={2} label="Menu scans" value={data.totalScans} hint={`${data.conversionRate.toFixed(0)}% placed an order`} />
            <Kpi index={3} label="Rating" value={data.ratingCount ? `${data.averageRating.toFixed(1)} ★` : '—'} hint={`${data.ratingCount} reviews`} />
          </div>

          <div className="card">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold">Daily trend</h3>
              <select className="input-field !w-auto" value={metric} onChange={(e) => setMetric(e.target.value)} aria-label="Metric">
                <option value="revenue">Revenue</option>
                <option value="orders">Orders</option>
                <option value="scans">Scans</option>
              </select>
            </div>
            <DailyBars series={data.series} field={metric} format={formatMetric} />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>{data.series[0]?.day}</span>
              <span>{data.series[data.series.length - 1]?.day}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card">
              <h3 className="mb-4 text-xl font-bold">Best sellers</h3>
              {data.topItems.length === 0 ? (
                <p className="text-sm text-gray-500">No orders in this period</p>
              ) : (
                <ol className="space-y-3">
                  {data.topItems.map((item, i) => (
                    <li key={item.name} className="flex items-center justify-between gap-3 text-sm">
                      <span><span className="mr-3 inline-grid h-6 w-6 place-items-center rounded-full bg-gray-100 font-mono text-xs text-gray-600">{i + 1}</span>{item.name}</span>
                      <span className="text-gray-600">{item.quantity} sold · {formatPrice(item.revenue)}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>
            <div className="card">
              <h3 className="mb-4 text-xl font-bold">Insights</h3>
              <ul className="space-y-2 text-sm text-gray-700">
                <li>Busiest hour: <strong>{data.peakHour || '—'}</strong></li>
                <li>Average order value: <strong>{formatPrice(data.averageOrderValue)}</strong></li>
                <li>Scan-to-order conversion: <strong>{data.conversionRate.toFixed(1)}%</strong></li>
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default AnalyticsTab
