import React, { useEffect, useState } from 'react'
import { orderService } from '../../firebase/services'
import { formatPrice, formatTime } from '../../lib/format'
import FeedbackForm from './FeedbackForm'
import { CheckCircle2, ChefHat, Clock, PartyPopper, XCircle } from 'lucide-react'

const STEPS = [
  { status: 'new', label: 'Received', icon: Clock },
  { status: 'preparing', label: 'Preparing', icon: ChefHat },
  { status: 'ready', label: 'Ready', icon: PartyPopper },
  { status: 'served', label: 'Served', icon: CheckCircle2 }
]

const OrderTracker = ({ orderId, hotelId, onDismiss }) => {
  const [order, setOrder] = useState(undefined)
  const [rated, setRated] = useState(() => localStorage.getItem(`s2s_rated_${orderId}`) === '1')

  useEffect(() => orderService.watchOrder(orderId, setOrder, () => setOrder(null)), [orderId])

  if (order === undefined) return <div className="skeleton h-24 w-full" />
  if (order === null) return null

  const stepIndex = STEPS.findIndex((s) => s.status === order.status)
  const cancelled = order.status === 'cancelled'

  const markRated = () => {
    localStorage.setItem(`s2s_rated_${orderId}`, '1')
    setRated(true)
  }

  return (
    <div className="card p-4">
      <div className="flex justify-between items-start mb-3">
        <div>
          <p className="font-semibold">Order · Table {order.tableNumber}</p>
          <p className="text-sm text-gray-500">{formatTime(order.createdAt)} · {order.itemCount} items · {formatPrice(order.total)}</p>
        </div>
        {(cancelled || order.status === 'served') && (
          <button onClick={onDismiss} className="text-sm text-gray-500 hover:text-gray-700">Dismiss</button>
        )}
      </div>

      {cancelled ? (
        <p className="flex items-center text-brand-700"><XCircle className="h-5 w-5 mr-2" /> This order was cancelled by the restaurant. Please ask your waiter.</p>
      ) : (
        <ol className="relative flex justify-between" aria-label="Order progress">
          <span aria-hidden="true" className="absolute left-[12.5%] right-[12.5%] top-[18px] h-0.5 rounded-full bg-gray-200">
            <span className="block h-full origin-left rounded-full bg-leaf transition-transform duration-700 ease-out-expo"
              style={{ transform: `scaleX(${Math.max(stepIndex, 0) / (STEPS.length - 1)})` }} />
          </span>
          {STEPS.map((step, i) => {
            const Icon = step.icon
            const done = i <= stepIndex
            return (
              <li key={step.status} className="relative flex flex-1 flex-col items-center text-center" aria-current={i === stepIndex ? 'step' : undefined}>
                <span className={`relative flex h-9 w-9 items-center justify-center rounded-full transition-colors duration-500 ${done ? 'bg-leaf text-cream' : 'bg-gray-200 text-gray-400'}`}>
                  {i === stepIndex && i < STEPS.length - 1 && <span className="motion-safe-only absolute inset-0 animate-ping rounded-full bg-leaf/40" />}
                  <Icon key={done ? 'on' : 'off'} className={`relative h-5 w-5 ${done ? 'animate-pop' : ''}`} />
                </span>
                <span className={`text-xs mt-1 ${done ? 'text-leaf font-medium' : 'text-gray-400'}`}>{step.label}</span>
              </li>
            )
          })}
        </ol>
      )}

      {order.status === 'served' && (
        <div className="mt-4 border-t border-gray-200 pt-4">
          {rated
            ? <p className="py-2 text-center font-medium text-leaf">Thank you for your feedback!</p>
            : <FeedbackForm hotelId={hotelId} orderId={orderId} tableNumber={order.tableNumber} onDone={markRated} />}
        </div>
      )}
    </div>
  )
}

export default OrderTracker
