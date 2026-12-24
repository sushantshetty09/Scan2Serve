import React, { useEffect } from 'react'
import { formatDateTime } from '../../lib/format'
import { X } from 'lucide-react'

const Detail = ({ label, children, wide }) => (
  <div className={wide ? 'sm:col-span-2' : ''}>
    <dt className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">{label}</dt>
    <dd className="mt-1 break-words text-ink">{children || '—'}</dd>
  </div>
)

const HotelDetailModal = ({ hotel, onClose, actions }) => {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="hotel-detail-title" onClick={onClose}>
      <div className="modal-panel sm:max-w-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src={hotel.profilePhotoUrl || '/placeholder-hotel.svg'} alt="" className="h-14 w-14 rounded-2xl object-cover" />
            <div>
              <h2 id="hotel-detail-title" className="text-2xl font-bold">{hotel.hotelName}</h2>
              <p className="text-sm text-gray-500">Registered {formatDateTime(hotel.createdAt)}</p>
            </div>
          </div>
          <button onClick={onClose} className="icon-btn" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>

        <dl className="grid gap-5 sm:grid-cols-2">
          <Detail label="Owner">{hotel.ownerName}</Detail>
          <Detail label="Phone">{hotel.phone}</Detail>
          <Detail label="Email">{hotel.email}</Detail>
          <Detail label="Plan">{hotel.plan === 'pro' ? 'Pro' : 'Free'}</Detail>
          <Detail label="Address" wide>{hotel.address}</Detail>
          <Detail label="Description" wide>{hotel.description}</Detail>
        </dl>

        {hotel.hotelPhotos?.length > 0 && (
          <div className="mt-6">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">Photos</p>
            <div className="grid grid-cols-3 gap-3">
              {hotel.hotelPhotos.map((photo) => (
                <img key={photo} src={photo} alt="" className="aspect-[4/3] w-full rounded-xl object-cover" />
              ))}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap justify-end gap-3 border-t border-gray-200 pt-5">
          {actions}
          <button onClick={onClose} className="btn-secondary">Close</button>
        </div>
      </div>
    </div>
  )
}

export default HotelDetailModal
