import React, { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, QrCode } from 'lucide-react'
import HeroVisual from './landing/HeroVisual'
import { PLAN_LIMITS } from '../lib/constants'
import { useReveal } from '../hooks/useReveal'

const TICKER = [
  'No app to download', 'Veg / non-veg marks', 'Table-wise QR codes', 'Live kitchen board',
  'Call waiter in one tap', "Today's specials", 'Offer prices', 'Ratings after every meal', 'Sales analytics'
]

const SCREENS = [
  {
    no: '01',
    who: 'For your guests',
    title: 'Scan, browse, order — from the table.',
    points: ['Menu opens in the phone browser, nothing to install', 'Filter veg-only, see spice levels and specials', 'Track the order live, call a waiter, ask for the bill']
  },
  {
    no: '02',
    who: 'For your kitchen',
    title: 'Every order lands as a ticket, instantly.',
    points: ['New, preparing, ready, served — one tap each', 'A chime for new orders and table requests', 'Orders waiting 20 minutes or more turn red']
  },
  {
    no: '03',
    who: 'For you, the owner',
    title: 'Know what sells, when, and how guests feel.',
    points: ['Revenue, orders and average bill for 7 or 30 days', 'Best sellers and your busiest hour', 'Scan-to-order conversion and star ratings']
  }
]

const STEPS = [
  ['Register', 'Tell us about your restaurant. It takes two minutes.'],
  ['Get approved', 'We verify every listing to keep the platform trustworthy.'],
  ['Build your menu', 'Add dishes, photos and offers, then pick a menu style.'],
  ['Print & place', 'Print a QR poster for each table. Orders start flowing in.']
]

const MANIFESTO = [
  ['Reprint costs', '₹0. Change a price and every table sees it at once.'],
  ['Setup time', 'One evening: menu, tables and QR posters.'],
  ['Hardware', 'None. Any phone, tablet or laptop runs the dashboard.']
]

const Kicker = ({ no, label, dark = false }) => (
  <div className={`reveal mb-10 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.25em] sm:text-xs ${dark ? 'text-saffron' : 'text-ink/60'}`}>
    <span>§ {no}</span>
    <span className={`h-px flex-1 ${dark ? 'bg-cream/20' : 'bg-ink/25'}`} />
    <span>{label}</span>
  </div>
)

const Nav = () => (
  <header className="relative z-20">
    <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-6 sm:px-8" aria-label="Main">
      <Link to="/" className="group flex items-center gap-2 text-ink">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-ink text-saffron transition-transform duration-500 ease-spring group-hover:rotate-[-12deg] group-hover:scale-110"><QrCode className="h-5 w-5" /></span>
        <span className="font-display text-xl font-bold tracking-tight sm:text-2xl">Scan2Serves</span>
      </Link>
      <div className="hidden items-center gap-8 text-sm font-medium text-ink/80 md:flex">
        <a href="#product" className="link-sweep">Product</a>
        <a href="#how" className="link-sweep">How it works</a>
        <a href="#pricing" className="link-sweep">Pricing</a>
      </div>
      <div className="flex items-center gap-3">
        <Link to="/hotel/login" className="hidden text-sm font-semibold text-ink hover:text-chilli sm:inline">Restaurant login</Link>
        <Link to="/hotel/register" className="btn-ink whitespace-nowrap !px-4 !py-2.5 text-sm sm:!px-5">Register free</Link>
      </div>
    </nav>
  </header>
)

const Hero = () => (
  <section className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-6 sm:px-8 lg:grid-cols-[1.15fr_1fr] lg:pt-12">
    <div>
      <p className="motion-safe-only animate-rise mb-8 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[11px] uppercase tracking-[0.25em] text-ink/60">
        <span>No. 01</span><span className="h-px w-10 bg-ink/30 sm:w-16" /><span>The menu, printed fresh daily</span>
      </p>
      <h1 className="motion-safe-only animate-rise font-display text-[clamp(3rem,13vw,5.8rem)] font-bold leading-[0.92] tracking-tight text-ink [animation-delay:80ms]">
        Scan.<br />Order.<br />
        <em className="font-medium text-chilli">Served.</em>
      </h1>
      <p className="motion-safe-only animate-rise mt-8 max-w-xl text-lg leading-relaxed text-ink/75 [animation-delay:160ms]">
        Guests order from their own phones. Your kitchen sees every order the moment it&apos;s placed.
        You see what sells. All from one QR code on each table, with no app to install and no new hardware.
      </p>
      <div className="motion-safe-only animate-rise mt-10 flex flex-col gap-3 sm:flex-row [animation-delay:240ms]">
        <Link to="/hotel/register" className="btn-ink text-base">
          Register your restaurant <ArrowRight className="h-4 w-4" />
        </Link>
        <a href="#how" className="btn-line text-base">See how it works</a>
      </div>
      <p className="mt-6 text-sm text-ink/60">Free to start · Set up in an evening · Works on any phone</p>
    </div>
    <HeroVisual />
  </section>
)

const Ticker = () => (
  <div className="relative overflow-hidden border-y-2 border-ink bg-saffron py-4" aria-label="Features">
    <div className="motion-safe-only flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-xl italic text-ink">
      {[...TICKER, ...TICKER].map((t, i) => (
        <span key={i} className="flex items-center gap-10" aria-hidden={i >= TICKER.length}>
          {t} <span className="not-italic text-chilli">✦</span>
        </span>
      ))}
    </div>
  </div>
)

const Screens = () => (
  <section id="product" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
    <Kicker no="01" label="The product" />
    <div className="mb-16 grid gap-6 lg:grid-cols-[1fr_1.3fr] lg:items-end">
      <h2 className="reveal font-display text-[clamp(2.5rem,8vw,3.75rem)] font-bold leading-[1.02] tracking-tight text-ink">
        One service.<br /><em className="font-medium text-chilli">Three screens.</em>
      </h2>
      <p className="reveal max-w-xl text-lg text-ink/70 lg:justify-self-end" style={{ '--i': 1 }}>
        Scan2Serves connects the table, the kitchen and the owner&apos;s phone. Nobody has to run back
        and forth with a notepad, and no order gets lost in the rush.
      </p>
    </div>
    <ol className="border-t-2 border-ink">
      {SCREENS.map((s, i) => (
        <li key={s.no} style={{ '--i': i }} className="reveal group grid gap-6 border-b border-ink/20 py-10 transition-colors hover:bg-cream/80 md:grid-cols-[120px_1fr_1.1fr] md:px-4">
          <span className="font-display text-5xl font-bold text-saffron sm:text-6xl transition-transform duration-500 ease-spring group-hover:-translate-y-2 group-hover:rotate-[-4deg]">{s.no}</span>
          <div>
            <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-chilli">{s.who}</p>
            <h3 className="font-display text-2xl font-medium leading-tight text-ink sm:text-3xl">{s.title}</h3>
          </div>
          <ul className="space-y-3 self-center">
            {s.points.map((p) => (
              <li key={p} className="flex gap-3 text-ink/80">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-leaf" /> {p}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  </section>
)

const Manifesto = () => (
  <section className="border-y-2 border-ink bg-cream">
    <div className="mx-auto grid max-w-7xl gap-6 px-5 py-20 sm:px-8 lg:grid-cols-[auto_1fr] lg:gap-16 lg:py-28">
      <p className="reveal select-none font-display text-[clamp(6rem,20vw,13rem)] font-bold leading-[0.7] text-saffron" aria-hidden="true">“</p>
      <div>
        <blockquote style={{ '--i': 1 }} className="reveal font-display text-[clamp(2rem,5.5vw,4.25rem)] font-medium leading-[1.05] tracking-tight text-ink">
          The laminated menu had a good run. <em className="text-chilli">Yours can change before lunch.</em>
        </blockquote>
        <dl style={{ '--i': 2 }} className="reveal mt-10 grid gap-6 border-t border-ink/20 pt-8 sm:grid-cols-3">
          {MANIFESTO.map(([k, v]) => (
            <div key={k}>
              <dt className="font-mono text-xs uppercase tracking-[0.25em] text-chilli">{k}</dt>
              <dd className="mt-2 text-ink/75">{v}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  </section>
)

const HowItWorks = () => (
  <section id="how" className="relative overflow-hidden bg-ink py-20 text-cream sm:py-24">
    <div className="grain pointer-events-none absolute inset-0 opacity-60" />
    <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
      <Kicker no="02" label="How it works" dark />
      <h2 style={{ '--i': 1 }} className="reveal mb-16 max-w-2xl font-display text-[clamp(2.5rem,7vw,3rem)] font-bold leading-[1.02] tracking-tight">
        From sign-up to first order in <em className="font-medium text-saffron">four steps.</em>
      </h2>
      <ol className="grid gap-px overflow-hidden rounded-3xl border border-cream/15 bg-cream/15 sm:grid-cols-2 lg:grid-cols-4">
        {STEPS.map(([title, text], i) => (
          <li key={title} style={{ '--i': i }} className="reveal group bg-ink p-6 transition-colors sm:p-8 duration-300 hover:bg-[#2a201a]">
            <span className="mb-10 block font-mono text-sm text-saffron transition-transform duration-500 ease-out-expo group-hover:translate-x-2">STEP 0{i + 1}</span>
            <h3 className="mb-3 font-display text-2xl font-medium">{title}</h3>
            <p className="text-cream/70">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  </section>
)

const Pricing = () => (
  <section id="pricing" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-24">
    <Kicker no="03" label="Pricing" />
    <h2 className="reveal mb-4 font-display text-[clamp(2.5rem,7vw,3rem)] font-bold tracking-tight text-ink">Simple pricing.</h2>
    <p style={{ '--i': 1 }} className="reveal mb-14 max-w-xl text-lg text-ink/70">Start free. Upgrade when you grow beyond one dining room.</p>
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
      <div style={{ '--i': 2 }} className="reveal">
      <div className="relative rounded-[2rem] border-2 border-ink bg-cream p-6 shadow-[8px_8px_0_0_#1d1611] sm:p-10 sm:shadow-[10px_10px_0_0_#1d1611] transition-[transform,box-shadow] duration-300 ease-out-expo hover:translate-x-1 hover:translate-y-1 hover:shadow-[6px_6px_0_0_#1d1611]">
        <span className="absolute -top-4 left-8 rounded-full bg-leaf px-4 py-1 text-sm font-semibold text-cream">Available now</span>
        <h3 className="font-display text-3xl font-bold text-ink">Free</h3>
        <p className="mt-1 text-ink/70">Everything you need to go digital.</p>
        <p className="my-8 font-display text-5xl font-bold text-ink sm:text-6xl">₹0<span className="text-xl font-medium text-ink/60"> / month</span></p>
        <ul className="mb-10 grid gap-3 text-ink/80 sm:grid-cols-2">
          {[`Up to ${PLAN_LIMITS.free.maxMenuItems} menu items`, `Up to ${PLAN_LIMITS.free.maxTables} tables`, 'Table ordering & live kitchen board', 'Waiter calls & bill requests', 'Analytics & feedback', 'Printable QR posters'].map((f) => (
            <li key={f} className="flex gap-2"><Check className="h-5 w-5 shrink-0 text-leaf" /> {f}</li>
          ))}
        </ul>
        <Link to="/hotel/register" className="btn-ink group">Register free <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" /></Link>
      </div>
      </div>
      <div style={{ '--i': 3 }} className="reveal rounded-[2rem] border-2 border-dashed border-ink/40 p-6 sm:p-10">
        <h3 className="font-display text-3xl font-bold text-ink">Pro</h3>
        <p className="mt-1 text-ink/70">For busy restaurants and multi-floor venues.</p>
        <p className="my-8 font-display text-4xl font-medium italic text-ink/70">Coming soon</p>
        <ul className="space-y-3 text-ink/80">
          {[`Up to ${PLAN_LIMITS.pro.maxMenuItems} menu items`, `Up to ${PLAN_LIMITS.pro.maxTables} tables`, 'Priority support'].map((f) => (
            <li key={f} className="flex gap-2"><Check className="h-5 w-5 shrink-0 text-saffron" /> {f}</li>
          ))}
        </ul>
      </div>
    </div>
  </section>
)

const FinalCta = () => (
  <section className="px-5 pb-24 sm:px-8">
    <div className="reveal relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-chilli px-6 py-14 text-cream sm:rounded-[2.5rem] sm:px-16 sm:py-16">
      <div className="grain pointer-events-none absolute inset-0 opacity-70" />
      <div className="motion-safe-only absolute -right-16 -top-16 h-72 w-72 animate-float rounded-full bg-saffron/40 blur-2xl" />
      <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="max-w-2xl font-display text-4xl font-bold leading-tight sm:text-5xl">
          Your next rush hour could run itself.
        </h2>
        <Link to="/hotel/register" className="group inline-flex items-center gap-2 self-start rounded-full bg-cream px-7 py-4 font-semibold text-ink transition hover:scale-[1.03] hover:bg-saffron active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-cream lg:self-auto">
          Get started free <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </div>
  </section>
)

const Footer = () => (
  <footer className="border-t border-ink/15">
    <div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 text-sm text-ink/60 sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <p className="flex items-center gap-2">
        <span className="font-display text-lg font-bold text-ink">Scan2Serves</span>
        © {new Date().getFullYear()}
      </p>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Link to="/hotel/register" className="hover:text-ink">Register</Link>
        <Link to="/hotel/login" className="hover:text-ink">Restaurant login</Link>
        <Link to="/admin/login" className="hover:text-ink">Admin</Link>
      </div>
    </div>
  </footer>
)

const LandingPage = () => {
  const rootRef = useRef(null)
  useReveal(rootRef)
  return (
  <div ref={rootRef} className="min-h-screen bg-paper font-body text-ink antialiased">
    <div className="grain">
      <Nav />
    </div>
    <main>
      <div className="grain relative overflow-hidden">
        <div className="motion-safe-only pointer-events-none absolute -left-40 top-10 h-[28rem] w-[28rem] animate-float rounded-full bg-saffron/20 blur-3xl" />
        <Hero />
      </div>
      <Ticker />
      <Screens />
      <Manifesto />
      <HowItWorks />
      <Pricing />
      <FinalCta />
    </main>
    <Footer />
  </div>
  )
}

export default LandingPage
