import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import QRCode from 'react-qr-code'
import { menuUrl } from '../../../lib/urls'
import { Copy, Download, ExternalLink, Printer } from 'lucide-react'
import { useToast } from '../../../contexts/ToastContext'
import SectionHeader from '../../../components/SectionHeader'
import Toggle from '../../../components/Toggle'

const downloadSvgAsPng = (svgId, fileName) => {
  const svg = document.getElementById(svgId)
  if (!svg) return
  const data = new XMLSerializer().serializeToString(svg)
  const img = new Image()
  img.onload = () => {
    const scale = 4
    const canvas = document.createElement('canvas')
    canvas.width = img.width * scale
    canvas.height = img.height * scale
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    const link = document.createElement('a')
    link.download = fileName
    link.href = canvas.toDataURL('image/png')
    link.click()
  }
  img.src = `data:image/svg+xml;base64,${btoa(unescape(encodeURIComponent(data)))}`
}

const TablesTab = ({ hotel, saveHotel, limits }) => {
  const { addToast } = useToast()
  const [tableCount, setTableCount] = useState(hotel.tableCount || 10)
  const url = menuUrl(hotel.qrCodeId)

  const handleSaveTables = (e) => {
    e.preventDefault()
    const count = Math.floor(Number(tableCount))
    if (!(count >= 1 && count <= limits.maxTables)) {
      addToast(`Choose between 1 and ${limits.maxTables} tables on your plan`, 'warning')
      return
    }
    saveHotel({ tableCount: count }, 'Tables updated')
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url)
      addToast('Menu link copied', 'success')
    } catch {
      addToast('Could not copy link', 'error')
    }
  }

  return (
    <>
      <SectionHeader title="Tables & QR codes" description="Each table gets its own QR code, so orders and waiter calls arrive tagged with the table number." />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <section className="card">
            <div className="flex items-start justify-between gap-6">
              <div>
                <h3 className="text-xl font-bold">Online ordering</h3>
                <p className="mt-1 text-sm text-gray-600">Turn off to show the menu only, e.g. during a rush or after hours.</p>
              </div>
              <Toggle
                checked={hotel.acceptingOrders !== false}
                onChange={(on) => saveHotel({ acceptingOrders: on }, on ? 'Ordering turned on' : 'Ordering paused')}
                label="Accept orders from tables"
                srOnlyLabel
              />
            </div>
          </section>

          <form onSubmit={handleSaveTables} className="card">
            <h3 className="text-xl font-bold">Tables</h3>
            <p className="mt-1 mb-5 text-sm text-gray-600">Up to {limits.maxTables} tables on your plan.</p>
            <label htmlFor="tableCount" className="field-label">Number of tables</label>
            <div className="flex gap-3">
              <input id="tableCount" type="number" min="1" max={limits.maxTables} className="input-field max-w-[10rem]"
                value={tableCount} onChange={(e) => setTableCount(e.target.value)} />
              <button type="submit" className="btn-primary">Save</button>
            </div>
            <div className="mt-6 border-t border-gray-200 pt-5">
              <Link to="/hotel/qr-posters" className="btn-secondary">
                <Printer className="mr-2 h-4 w-4" /> Print {hotel.tableCount || tableCount} table QR posters
              </Link>
            </div>
          </form>
        </div>

        <section className="card text-center">
          <h3 className="text-xl font-bold">General menu QR</h3>
          <p className="mx-auto mt-1 mb-6 max-w-sm text-sm text-gray-600">For your door, social media or takeaway counter. Guests pick their table when ordering.</p>
          <div className="mx-auto mb-5 inline-block rounded-2xl border border-gray-200 bg-white p-5">
            <QRCode id="general-qr" value={url} size={200} level="H" />
          </div>
          <p className="mb-6 break-all rounded-xl bg-gray-100 px-4 py-3 font-mono text-xs text-gray-600">{url}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => downloadSvgAsPng('general-qr', `${hotel.hotelName}-menu-qr.png`)} className="btn-primary">
              <Download className="mr-2 h-4 w-4" /> Download PNG
            </button>
            <button onClick={copyLink} className="btn-secondary"><Copy className="mr-2 h-4 w-4" /> Copy link</button>
            <a href={url} target="_blank" rel="noreferrer" className="btn-secondary"><ExternalLink className="mr-2 h-4 w-4" /> Preview</a>
          </div>
        </section>
      </div>
    </>
  )
}

export default TablesTab
