import React, { useState } from 'react'
import FeedbackForm from './FeedbackForm'
import { ChevronLeft, ChevronRight, Clock, MapPin, Phone } from 'lucide-react'

const InfoPanel = ({ hotel, tableNumber }) => {
  const [index, setIndex] = useState(0)
  const photos = hotel.hotelPhotos || []
  const step = (delta) => setIndex((prev) => (prev + delta + photos.length) % photos.length)

  return (
    <div className="space-y-6">
      {hotel.profilePhotoUrl && (
        <div className="flex justify-center">
          <img src={hotel.profilePhotoUrl} alt={hotel.hotelName} className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg" />
        </div>
      )}

      {hotel.description && (
        <div className="card">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">About {hotel.hotelName}</h2>
          <p className="text-gray-700 leading-relaxed whitespace-pre-line">{hotel.description}</p>
        </div>
      )}

      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact</h3>
        <div className="space-y-3 text-gray-700">
          {hotel.address && (
            <a className="flex items-center hover:text-brand-600" target="_blank" rel="noreferrer"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(hotel.address)}`}>
              <MapPin className="h-5 w-5 mr-3 text-gray-500 shrink-0" /> {hotel.address}
            </a>
          )}
          {hotel.phone && (
            <a className="flex items-center hover:text-brand-600" href={`tel:${hotel.phone.replace(/\s/g, '')}`}>
              <Phone className="h-5 w-5 mr-3 text-gray-500" /> {hotel.phone}
            </a>
          )}
          {hotel.openingHours && (
            <p className="flex items-center"><Clock className="h-5 w-5 mr-3 text-gray-500" /> {hotel.openingHours}</p>
          )}
        </div>
      </div>

      {photos.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Gallery</h3>
          <div className="relative">
            <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
              <img src={photos[index]} alt={`Gallery photo ${index + 1}`} className="w-full h-full object-cover" />
            </div>
            {photos.length > 1 && (
              <>
                <button onClick={() => step(-1)} aria-label="Previous photo"
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70">
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button onClick={() => step(1)} aria-label="Next photo"
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70">
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <div className="card">
        <FeedbackForm hotelId={hotel.id} tableNumber={tableNumber} />
      </div>
    </div>
  )
}

export default InfoPanel
