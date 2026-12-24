import React from 'react'
import Brand from './Brand'
import { LogOut } from 'lucide-react'

/** Top bar for signed-in areas: brand, context (title + subtitle), actions, logout. */
const AppHeader = ({ title, subtitle, avatarUrl, onLogout, actions, homeTo = '/' }) => (
  <header className="sticky top-0 z-30 border-b border-gray-200 bg-paper/90 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
      <div className="hidden sm:block"><Brand to={homeTo} /></div>
      <span className="hidden h-6 w-px bg-gray-300 sm:block" aria-hidden="true" />
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {avatarUrl && <img src={avatarUrl} alt="" className="h-9 w-9 shrink-0 rounded-full object-cover ring-2 ring-cream" />}
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold leading-tight text-ink">{title}</p>
          {subtitle && <p className="truncate text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        <button onClick={onLogout} className="btn-ghost !px-3" aria-label="Log out">
          <LogOut className="h-4 w-4 sm:mr-2" />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </div>
  </header>
)

export default AppHeader
