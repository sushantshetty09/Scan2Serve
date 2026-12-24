import React, { useEffect, useState } from 'react'
import { orderService, serviceRequestService } from '../../../firebase/services'
import { useToast } from '../../../contexts/ToastContext'
import { NEXT_ORDER_STATUS, ORDER_STATUS, SERVICE_REQUEST_TYPES } from '../../../lib/constants'
import { errorMessage, formatPrice, formatTime, minutesSince } from '../../../lib/format'
import SectionHeader from '../../../components/SectionHeader'
import { BellRing, Check, ChevronDown, ChevronRight, Clock, X } from 'lucide-react'

const COLUMNS = ['new', 'preparing', 'ready']
const LATE_AFTER_MINUTES = 20

const OrderTicket = ({ order, onAdvance, onCancel, busy }) => {
  const next = NEXT_ORDER_STATUS[order.status]
  const waited = minutesSince(order.createdAt)
  const late = waited >= LATE_AFTER_MINUTES
  return (
    <article
      className={`animate-drop-in rounded-2xl border bg-white p-4 shadow-[0_1px_2px_rgba(29,22,17,0.06)] transition-shadow duration-300 hover:shadow-[0_14px_30px_-14px_rgba(29,22,17,0.3)] ${late ? 'border-brand-400 ring-1 ring-brand-200' : 'border-gray-200'}`}
      aria-label={`Order for table ${order.tableNumber}`}
    >
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-xl font-bold leading-none">Table {order.tableNumber}</p>
          {order.customerName && <p className="mt-1 truncate text-sm text-gray-600">{order.customerName}</p>}
        </div>
        <span className={`badge shrink-0 ${late ? 'bg-brand-600 text-cream' : 'bg-gray-100 text-gray-600'}`}>
          <Clock className="h-3 w-3" /> {formatTime(order.createdAt)} · {waited}m
        </span>
      </header>

      <ul className="my-3 space-y-1 border-y border-dashed border-gray-300 py-3 font-mono text-[13px]">
        {order.items.map((line, i) => (
          <li key={`${line.itemId}-${i}`} className="flex justify-between gap-3">
            <span className="min-w-0"><strong>{line.quantity}×</strong> {line.name}</span>
            <span className="shrink-0 text-gray-500">{formatPrice(line.price * line.quantity)}</span>
          </li>
        ))}
      </ul>

      {order.note && (
        <p className="mb-3 rounded-xl bg-saffron/15 px-3 py-2 text-sm text-amber-900">
          <span className="font-semibold">Note:</span> {order.note}
        </p>
      )}

      <div className="mb-4 flex items-center justify-between text-sm font-semibold">
        <span className="text-gray-600">{order.itemCount} items</span>
        <span className="text-base">{formatPrice(order.total)}</span>
      </div>

      <div className="flex gap-2">
        {next && (
          <button disabled={busy} onClick={() => onAdvance(order, next)} className="btn-primary flex-1">
            Mark {ORDER_STATUS[next].label.toLowerCase()} <ChevronRight className="ml-1 h-4 w-4" />
          </button>
        )}
        {order.status === 'new' && (
          <button disabled={busy} onClick={() => onCancel(order)} className="btn-secondary !px-3" aria-label="Cancel order" title="Cancel order">
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </article>
  )
}

const RequestsBar = ({ requests, busyId, onResolve }) => (
  <section className="mb-6 rounded-2xl border border-saffron/60 bg-saffron/10 p-4" aria-label="Table requests">
    <h3 className="mb-3 flex items-center gap-2 font-body text-sm font-semibold uppercase tracking-[0.15em] text-amber-900">
      <BellRing className="h-4 w-4" /> Table requests ({requests.length})
    </h3>
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      {requests.map((req) => (
        <li key={req.id} className="flex animate-drop-in items-center justify-between gap-3 rounded-xl border border-gray-200 bg-white px-4 py-3">
          <div className="min-w-0">
            <p className="font-semibold">Table {req.tableNumber}</p>
            <p className="truncate text-sm text-gray-600">{SERVICE_REQUEST_TYPES[req.type]} · {minutesSince(req.createdAt)}m ago</p>
          </div>
          <button disabled={busyId === req.id} onClick={() => onResolve(req)} className="btn-primary !px-3" aria-label={`Mark table ${req.tableNumber} handled`} title="Mark handled">
            <Check className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  </section>
)

const OrdersTab = ({ orders, requests, error }) => {
  const { addToast } = useToast()
  const [busyId, setBusyId] = useState(null)
  const [showDone, setShowDone] = useState(false)
  const [, setTick] = useState(0)

  // Re-render every 30s so waiting times stay current.
  useEffect(() => {
    const timer = setInterval(() => setTick((t) => t + 1), 30000)
    return () => clearInterval(timer)
  }, [])

  const run = async (id, action, message) => {
    setBusyId(id)
    try {
      await action()
      if (message) addToast(message, 'success')
    } catch (err) {
      addToast(errorMessage(err), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const advance = (order, status) => run(order.id, () => orderService.updateStatus(order.id, status))
  const cancel = (order) => {
    if (!window.confirm(`Cancel order for table ${order.tableNumber}?`)) return
    run(order.id, () => orderService.updateStatus(order.id, 'cancelled'), 'Order cancelled')
  }
  const resolve = (req) => run(req.id, () => serviceRequestService.resolve(req.id))

  const done = orders.filter((o) => !COLUMNS.includes(o.status))
  const servedRevenue = done.filter((o) => o.status === 'served').reduce((s, o) => s + o.total, 0)

  if (error) {
    return (
      <div className="card border-brand-200 bg-brand-50 text-brand-800" role="alert">
        Could not load live orders. Check your connection and that the Firestore indexes are deployed.
      </div>
    )
  }

  return (
    <div>
      <SectionHeader title="Live orders" description="Updates instantly. A chime plays when a new order or table request arrives.">
        <span className="badge bg-leaf/15 text-leaf">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-leaf opacity-60 motion-safe-only" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-leaf" />
          </span>
          Live
        </span>
      </SectionHeader>

      {requests.length > 0 && <RequestsBar requests={requests} busyId={busyId} onResolve={resolve} />}

      <div className="grid gap-5 lg:grid-cols-3">
        {COLUMNS.map((status) => {
          const list = orders.filter((o) => o.status === status).reverse()
          return (
            <section key={status} className="flex min-h-[220px] flex-col rounded-3xl bg-gray-100/80 p-3" aria-label={`${ORDER_STATUS[status].label} orders`}>
              <h3 className="mb-3 flex items-center justify-between px-2 pt-1 font-body text-sm font-semibold">
                <span className="flex items-center gap-2">
                  <span className={`h-2.5 w-2.5 rounded-full ${ORDER_STATUS[status].dot}`} />
                  {ORDER_STATUS[status].label}
                </span>
                <span className="rounded-full bg-cream px-2.5 py-0.5 text-xs text-gray-600">{list.length}</span>
              </h3>
              <div className="flex-1 space-y-3">
                {list.map((order) => (
                  <OrderTicket key={order.id} order={order} onAdvance={advance} onCancel={cancel} busy={busyId === order.id} />
                ))}
                {list.length === 0 && (
                  <p className="grid h-full min-h-[140px] place-items-center rounded-2xl border border-dashed border-gray-300 text-sm text-gray-500">
                    No orders
                  </p>
                )}
              </div>
            </section>
          )
        })}
      </div>

      <section className="card mt-6 !p-0">
        <button
          onClick={() => setShowDone(!showDone)}
          aria-expanded={showDone}
          className="flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-4 text-left font-semibold hover:bg-gray-100/60"
        >
          <span>Completed in the last 24 hours <span className="text-gray-500">({done.length})</span></span>
          <span className="flex items-center gap-3">
            <span className="text-leaf">{formatPrice(servedRevenue)} served</span>
            <ChevronDown className={`h-4 w-4 transition-transform ${showDone ? 'rotate-180' : ''}`} />
          </span>
        </button>
        {showDone && (
          <ul className="divide-y divide-gray-200 border-t border-gray-200 px-6 text-sm">
            {done.length === 0 && <li className="py-4 text-gray-500">Nothing completed yet.</li>}
            {done.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <span className="text-gray-700">{formatTime(o.createdAt)} · Table {o.tableNumber} · {o.itemCount} items</span>
                <span className="flex items-center gap-3">
                  <span className={`badge ${ORDER_STATUS[o.status]?.color}`}>{ORDER_STATUS[o.status]?.label}</span>
                  <span className="w-20 text-right font-semibold">{formatPrice(o.total)}</span>
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default OrdersTab
