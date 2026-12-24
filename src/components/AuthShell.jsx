import React from 'react'
import Brand from './Brand'

/**
 * Split-screen layout for sign-in / register pages.
 * Left: brand story panel (hidden on small screens). Right: the form.
 */
const AuthShell = ({ eyebrow, title, subtitle, aside, children, footer, wide = false }) => (
  <div className="min-h-screen bg-paper lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
    <aside className="relative hidden overflow-hidden bg-ink text-cream lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div className="grain pointer-events-none absolute inset-0 opacity-60" />
      <div className="motion-safe-only pointer-events-none absolute -bottom-24 -left-24 h-96 w-96 animate-float rounded-full bg-saffron/30 blur-3xl" />
      <div className="relative">
        <Brand tone="light" size="lg" />
      </div>
      <div className="relative max-w-md animate-stagger" style={{ '--i': 2 }}>{aside}</div>
      <p className="relative text-sm text-cream/50">© {new Date().getFullYear()} Scan2Serves</p>
    </aside>

    <main className="flex min-h-screen flex-col px-5 py-8 sm:px-10 lg:min-h-0 lg:justify-center lg:py-12">
      <div className="mb-10 lg:hidden">
        <Brand />
      </div>
      <div className={`mx-auto w-full ${wide ? 'max-w-2xl' : 'max-w-md'}`}>
        {eyebrow && <p className="eyebrow mb-3 animate-stagger">{eyebrow}</p>}
        <h1 className="page-title animate-stagger text-4xl" style={{ '--i': 1 }}>{title}</h1>
        {subtitle && <p className="mt-2 animate-stagger text-gray-600" style={{ '--i': 2 }}>{subtitle}</p>}
        <div className="mt-8 animate-stagger" style={{ '--i': 3 }}>{children}</div>
        {footer && <div style={{ '--i': 4 }} className="mt-8 animate-stagger border-t border-gray-200 pt-6 text-sm text-gray-600">{footer}</div>}
      </div>
    </main>
  </div>
)

export default AuthShell
