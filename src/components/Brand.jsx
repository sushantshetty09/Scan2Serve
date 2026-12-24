import React from 'react'
import { Link } from 'react-router-dom'
import { QrCode } from 'lucide-react'

/** Scan2Serves wordmark. `tone="light"` for dark backgrounds. */
const Brand = ({ to = '/', tone = 'dark', size = 'md' }) => {
  const text = tone === 'light' ? 'text-cream' : 'text-ink'
  const mark = tone === 'light' ? 'bg-cream text-ink' : 'bg-ink text-saffron'
  const big = size === 'lg'
  return (
    <Link to={to} className={`inline-flex items-center gap-2.5 ${text} focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-600 rounded-lg`}>
      <span className={`grid place-items-center rounded-xl ${mark} ${big ? 'h-10 w-10' : 'h-9 w-9'}`}>
        <QrCode className={big ? 'h-5 w-5' : 'h-[18px] w-[18px]'} />
      </span>
      <span className={`font-display font-bold tracking-tight ${big ? 'text-2xl' : 'text-xl'}`}>Scan2Serves</span>
    </Link>
  )
}

export default Brand
