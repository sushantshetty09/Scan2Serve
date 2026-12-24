import { useEffect, useRef, useState } from 'react'
import { orderService, serviceRequestService } from '../firebase/services'

const playChime = () => {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext
    if (!Ctx) return
    const ctx = new Ctx()
    ;[880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.18)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.18 + 0.3)
      osc.connect(gain).connect(ctx.destination)
      osc.start(ctx.currentTime + i * 0.18)
      osc.stop(ctx.currentTime + i * 0.18 + 0.3)
    })
    setTimeout(() => ctx.close(), 1000)
  } catch {
    // Audio is best-effort; the badge still shows new activity.
  }
}

/**
 * Live orders (last 24h) and open waiter/bill requests for a hotel,
 * with a chime when something new arrives.
 */
export const useLiveOrders = (hotelId, enabled) => {
  const [orders, setOrders] = useState([])
  const [requests, setRequests] = useState([])
  const [error, setError] = useState(null)
  const seenOrders = useRef(null)
  const seenRequests = useRef(null)

  useEffect(() => {
    if (!hotelId || !enabled) return undefined

    const onError = (err) => setError(err)

    const unsubOrders = orderService.watchRecentOrders(hotelId, (list) => {
      const ids = new Set(list.map((o) => o.id))
      if (seenOrders.current && list.some((o) => o.status === 'new' && !seenOrders.current.has(o.id))) {
        playChime()
      }
      seenOrders.current = ids
      setOrders(list)
    }, onError)

    const unsubRequests = serviceRequestService.watchOpen(hotelId, (list) => {
      const ids = new Set(list.map((r) => r.id))
      if (seenRequests.current && list.some((r) => !seenRequests.current.has(r.id))) playChime()
      seenRequests.current = ids
      setRequests(list)
    }, onError)

    return () => {
      unsubOrders()
      unsubRequests()
    }
  }, [hotelId, enabled])

  return { orders, requests, error }
}
