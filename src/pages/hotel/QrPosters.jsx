import React from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'react-qr-code'
import { useAuth } from '../../contexts/AuthContext'
import { menuUrl } from '../../lib/urls'
import { ArrowLeft, Printer } from 'lucide-react'

const Poster = ({ hotelName, url, title }) => (
  <div className="poster flex flex-col items-center rounded-2xl border-2 border-ink bg-cream p-6 text-center">
    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-gray-500">{hotelName}</p>
    <h2 className="my-2 font-display text-4xl font-bold">{title}</h2>
    <div className="my-3 rounded-xl border border-gray-200 bg-white p-3">
      <QRCode value={url} size={180} level="H" />
    </div>
    <p className="font-semibold">Scan to see the menu & order</p>
    <p className="text-xs text-gray-500 mt-1">No app needed · Order from your table · Call waiter</p>
    <p className="text-[10px] text-gray-400 mt-3">Powered by Scan2Serves</p>
  </div>
)

const QrPosters = () => {
  const { hotel } = useAuth()
  if (!hotel) return null
  const tables = Array.from({ length: hotel.tableCount || 10 }, (_, i) => String(i + 1))

  return (
    <div className="min-h-screen bg-paper p-4 sm:p-6">
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body, .min-h-screen { background: #fff !important; }
          .poster { break-inside: avoid; page-break-inside: avoid; }
          .poster-grid { gap: 12mm !important; }
        }
      `}</style>
      <div className="no-print mx-auto mb-6 flex max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link to="/hotel/dashboard" className="btn-ghost">
          <ArrowLeft className="h-4 w-4 mr-2" /> Back to dashboard
        </Link>
        <button onClick={() => window.print()} className="btn-primary">
          <Printer className="h-4 w-4 mr-2" /> Print {tables.length} posters
        </button>
      </div>
      <div className="poster-grid max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-2 gap-6">
        {tables.map((t) => (
          <Poster key={t} hotelName={hotel.hotelName} title={`Table ${t}`} url={menuUrl(hotel.qrCodeId, t)} />
        ))}
      </div>
    </div>
  )
}

export default QrPosters
