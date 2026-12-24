import React, { useEffect, useState } from 'react'
import VegMark from '../../components/VegMark'

const STATUSES = [
  { label: 'NEW', tone: 'bg-saffron text-ink' },
  { label: 'PREPARING', tone: 'bg-ink text-cream' },
  { label: 'READY', tone: 'bg-chilli text-cream' },
  { label: 'SERVED', tone: 'bg-leaf text-cream' }
]

const DISHES = [
  { name: 'Paneer Tikka', price: '₹229', was: '₹260', veg: true, qty: 1 },
  { name: 'Hyderabadi Biryani', price: '₹299', veg: false, qty: 2, special: true },
  { name: 'Butter Naan', price: '₹60', veg: true, qty: 0 },
  { name: 'Masala Chai', price: '₹50', veg: true, qty: 0 }
]

const usePrefersReducedMotion = () => {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

const Phone = () => (
  <div className="relative w-[260px] sm:w-[280px] rounded-[2.4rem] bg-ink p-2.5 shadow-[0_40px_80px_-30px_rgba(29,22,17,0.55)]">
    <div className="rounded-[2rem] overflow-hidden bg-cream">
      <div className="bg-gradient-to-br from-amber-900 to-amber-700 px-5 pt-8 pb-5 text-yellow-100">
        <p className="text-[10px] tracking-[0.3em] uppercase opacity-70">Table 5</p>
        <p className="font-display text-2xl leading-tight">Spice Garden</p>
        <div className="mt-3 flex gap-1.5 text-[10px]">
          {['All', "Today's special", 'Veg only'].map((c, i) => (
            <span key={c} className={`rounded-full px-2 py-0.5 border ${i === 0 ? 'bg-yellow-100 text-amber-900 border-yellow-100' : 'border-yellow-100/40'}`}>{c}</span>
          ))}
        </div>
      </div>
      <ul className="divide-y divide-ink/10 px-4">
        {DISHES.map((d) => (
          <li key={d.name} className="flex items-center gap-2 py-3">
            <VegMark isVeg={d.veg} />
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-semibold text-ink truncate">
                {d.name}
                {d.special && <span className="ml-1 text-[9px] bg-saffron/90 text-ink rounded px-1 align-middle">SPECIAL</span>}
              </p>
              <p className="text-[12px] text-ink/70">
                {d.price}{d.was && <span className="ml-1 line-through opacity-60">{d.was}</span>}
              </p>
            </div>
            {d.qty ? (
              <span className="text-[11px] font-bold border border-ink/20 rounded-md px-2 py-0.5 text-ink">− {d.qty} +</span>
            ) : (
              <span className="text-[11px] font-bold rounded-md px-2.5 py-0.5 bg-leaf text-cream">ADD</span>
            )}
          </li>
        ))}
      </ul>
      <div className="m-3 rounded-xl bg-ink px-4 py-3 text-cream flex justify-between text-[12px] font-semibold">
        <span>3 items</span>
        <span>₹827 · Place order →</span>
      </div>
    </div>
  </div>
)

const Ticket = ({ statusIndex }) => {
  const status = STATUSES[statusIndex]
  return (
    <div className="ticket-edge w-[210px] bg-white px-5 py-6 font-mono text-[11px] text-ink shadow-[0_25px_50px_-20px_rgba(29,22,17,0.45)]">
      <p className="text-center tracking-[0.25em] font-bold">K.O.T</p>
      <p className="text-center opacity-60">Spice Garden · 8:42 PM</p>
      <div className="my-3 border-t border-dashed border-ink/40" />
      <p className="flex justify-between font-bold text-[13px]"><span>TABLE 5</span><span>#0142</span></p>
      <div className="my-3 border-t border-dashed border-ink/40" />
      <p className="flex justify-between"><span>1 × Paneer Tikka</span></p>
      <p className="flex justify-between"><span>2 × Hyd. Biryani</span></p>
      <p className="mt-2 opacity-70">Note: less spicy</p>
      <div className="my-3 border-t border-dashed border-ink/40" />
      <p className={`text-center font-bold tracking-[0.2em] rounded py-1 transition-colors duration-500 ${status.tone}`} aria-live="polite">
        {status.label}
      </p>
    </div>
  )
}

const HeroVisual = () => {
  const reduced = usePrefersReducedMotion()
  const [statusIndex, setStatusIndex] = useState(reduced ? 1 : 0)

  useEffect(() => {
    if (reduced) return undefined
    const timer = setInterval(() => setStatusIndex((i) => (i + 1) % STATUSES.length), 1800)
    return () => clearInterval(timer)
  }, [reduced])

  return (
    <div className="relative mx-auto -mb-20 h-[560px] w-full max-w-[460px] origin-top scale-[0.84] min-[400px]:mb-0 min-[400px]:scale-100" aria-hidden="true">
      <div className="absolute inset-x-6 top-10 bottom-6 rounded-[3rem] bg-saffron/25 rotate-[-6deg]" />
      <div className="absolute left-0 top-0 motion-safe-only animate-rise">
        <Phone />
      </div>
      <div className="absolute right-0 top-48 sm:top-40 motion-safe-only animate-ticket-in" style={{ transform: 'rotate(4deg)' }}>
        <Ticket statusIndex={statusIndex} />
      </div>
      <div className="absolute right-6 bottom-4 rounded-full bg-chilli text-cream px-4 py-2 text-sm font-semibold shadow-lg motion-safe-only animate-rise [animation-delay:900ms]">
        🔔 Table 7 asked for the bill
      </div>
    </div>
  )
}

export default HeroVisual
