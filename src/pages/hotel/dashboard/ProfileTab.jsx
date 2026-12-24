import React, { useState } from 'react'
import { hotelService } from '../../../firebase/services'
import { useToast } from '../../../contexts/ToastContext'
import { MAX_GALLERY_PHOTOS } from '../../../lib/constants'
import { errorMessage } from '../../../lib/format'
import { Building, Upload, X } from 'lucide-react'
import SectionHeader from '../../../components/SectionHeader'

const FIELDS = [
  { name: 'hotelName', label: 'Restaurant name', type: 'text', required: true, max: 100 },
  { name: 'ownerName', label: 'Owner name', type: 'text', required: true, max: 100 },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, max: 20 },
  { name: 'openingHours', label: 'Opening hours', type: 'text', placeholder: 'e.g. 11:00 AM – 11:00 PM', max: 60 }
]

const ProfileTab = ({ hotel, hotelId, saveHotel }) => {
  const { addToast } = useToast()
  const [uploading, setUploading] = useState(false)
  const [form, setForm] = useState({
    hotelName: hotel.hotelName || '',
    ownerName: hotel.ownerName || '',
    phone: hotel.phone || '',
    openingHours: hotel.openingHours || '',
    address: hotel.address || '',
    description: hotel.description || ''
  })

  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const trimmed = Object.fromEntries(Object.entries(form).map(([k, v]) => [k, v.trim()]))
    saveHotel(trimmed, 'Profile updated')
  }

  const handleUpload = async (e, kind) => {
    const file = e.target.files[0]
    e.target.value = ''
    if (!file) return
    const photos = hotel.hotelPhotos || []
    if (kind === 'gallery' && photos.length >= MAX_GALLERY_PHOTOS) {
      addToast(`Maximum ${MAX_GALLERY_PHOTOS} photos allowed`, 'warning')
      return
    }
    setUploading(true)
    try {
      const url = await hotelService.uploadHotelPhoto(hotelId, file)
      const update = kind === 'profile' ? { profilePhotoUrl: url } : { hotelPhotos: [...photos, url] }
      await saveHotel(update, 'Photo uploaded')
    } catch (err) {
      addToast(err?.code ? errorMessage(err) : err.message, 'error')
    } finally {
      setUploading(false)
    }
  }

  const handleDelete = async (url) => {
    if (!window.confirm('Delete this photo?')) return
    const ok = await saveHotel({ hotelPhotos: hotel.hotelPhotos.filter((p) => p !== url) }, 'Photo deleted')
    if (ok) hotelService.deleteHotelPhoto(url).catch(() => {})
  }

  return (
    <>
      <SectionHeader title="Profile" description="This information appears on your customer menu." />
      <div className="grid items-start gap-6 lg:grid-cols-3">
      <form onSubmit={handleSubmit} className="card space-y-5 lg:col-span-2">
        <h3 className="text-xl font-bold">Restaurant information</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {FIELDS.map((f) => (
            <div key={f.name}>
              <label htmlFor={f.name} className="field-label">{f.label}</label>
              <input id={f.name} type={f.type} required={f.required} maxLength={f.max} placeholder={f.placeholder}
                className="input-field" value={form[f.name]} onChange={set(f.name)} />
            </div>
          ))}
        </div>
        <div>
          <label htmlFor="address" className="field-label">Address</label>
          <textarea id="address" rows={2} maxLength={300} className="input-field" value={form.address} onChange={set('address')} />
        </div>
        <div>
          <label htmlFor="description" className="field-label">Description</label>
          <textarea id="description" rows={3} maxLength={1000} className="input-field" value={form.description} onChange={set('description')} />
        </div>
        <div className="flex justify-end border-t border-gray-200 pt-5"><button type="submit" className="btn-primary">Save profile</button></div>
      </form>

      <div className="card">
        <h3 className="mb-5 text-xl font-bold">Photos</h3>
        <p className="block text-sm font-medium text-gray-700 mb-2">Logo / profile photo</p>
        <div className="flex items-center space-x-4 mb-6">
          {hotel.profilePhotoUrl ? (
            <img src={hotel.profilePhotoUrl} alt="Profile" className="h-20 w-20 rounded-full object-cover" />
          ) : (
            <div className="h-20 w-20 rounded-full bg-gray-100 flex items-center justify-center"><Building className="h-8 w-8 text-gray-400" /></div>
          )}
          <label className={`btn-secondary cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
            <Upload className="inline h-4 w-4 mr-2" /> Upload
            <input type="file" accept="image/*" onChange={(e) => handleUpload(e, 'profile')} className="hidden" />
          </label>
        </div>

        <div className="flex justify-between items-center mb-2">
          <p className="text-sm font-medium text-gray-700">Gallery ({hotel.hotelPhotos?.length || 0}/{MAX_GALLERY_PHOTOS})</p>
          {(hotel.hotelPhotos?.length || 0) < MAX_GALLERY_PHOTOS && (
            <label className={`btn-secondary cursor-pointer text-sm ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
              <Upload className="inline h-3 w-3 mr-1" /> Add
              <input type="file" accept="image/*" onChange={(e) => handleUpload(e, 'gallery')} className="hidden" />
            </label>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {hotel.hotelPhotos?.map((photo, index) => (
            <div key={photo} className="relative group">
              <img src={photo} alt={`Gallery ${index + 1}`} className="w-full h-20 object-cover rounded" />
              <button onClick={() => handleDelete(photo)} aria-label="Delete photo"
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
        {uploading && <p className="text-sm text-gray-500 mt-3">Uploading...</p>}
      </div>
    </div>
    </>
  )
}

export default ProfileTab
