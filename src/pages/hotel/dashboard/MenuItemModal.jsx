import React, { useState } from 'react'
import { MENU_CATEGORIES, SPICE_LEVELS } from '../../../lib/constants'
import VegMark from '../../../components/VegMark'
import { X } from 'lucide-react'

export const EMPTY_ITEM = {
  itemName: '',
  description: '',
  price: '',
  offerPrice: '',
  category: '',
  isAvailable: true,
  isVeg: true,
  isSpecial: false,
  spiceLevel: 0,
  itemPhotoUrl: ''
}

const MenuItemModal = ({ initial, isEditing, onSave, onClose }) => {
  const [form, setForm] = useState({ ...EMPTY_ITEM, ...initial, offerPrice: initial.offerPrice ?? '' })
  const [photo, setPhoto] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const set = (field) => (e) =>
    setForm({ ...form, [field]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    const price = Number(form.price)
    const offer = form.offerPrice === '' ? null : Number(form.offerPrice)
    if (!(price >= 0)) return setError('Enter a valid price')
    if (offer !== null && !(offer >= 0 && offer < price)) return setError('Offer price must be lower than the price')
    setError('')
    setSaving(true)
    const ok = await onSave({ ...form, price, offerPrice: offer }, photo)
    setSaving(false)
    if (ok) onClose()
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">{isEditing ? 'Edit menu item' : 'Add menu item'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" aria-label="Close">
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="field-label" htmlFor="itemName">Item name *</label>
            <input id="itemName" required maxLength={100} className="input-field" value={form.itemName} onChange={set('itemName')} />
          </div>

          <div>
            <label className="field-label" htmlFor="description">Description</label>
            <textarea id="description" maxLength={500} rows={2} className="input-field" value={form.description} onChange={set('description')} />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="price">Price *</label>
              <input id="price" type="number" min="0" step="0.01" required className="input-field" value={form.price} onChange={set('price')} />
            </div>
            <div>
              <label className="field-label" htmlFor="offerPrice">Offer price</label>
              <input id="offerPrice" type="number" min="0" step="0.01" className="input-field" placeholder="Optional" value={form.offerPrice} onChange={set('offerPrice')} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="field-label" htmlFor="category">Category *</label>
              <input id="category" list="menu-categories" required maxLength={50} className="input-field" value={form.category} onChange={set('category')} placeholder="Pick or type" />
              <datalist id="menu-categories">
                {MENU_CATEGORIES.map((c) => <option key={c} value={c} />)}
              </datalist>
            </div>
            <div>
              <label className="field-label" htmlFor="spiceLevel">Spice level</label>
              <select id="spiceLevel" className="input-field" value={form.spiceLevel} onChange={(e) => setForm({ ...form, spiceLevel: Number(e.target.value) })}>
                {SPICE_LEVELS.map((label, i) => <option key={label} value={i}>{label}</option>)}
              </select>
            </div>
          </div>

          <fieldset>
            <legend className="field-label">Food type & tags</legend>
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'veg', label: 'Veg', type: 'radio', checked: form.isVeg, onChange: () => setForm({ ...form, isVeg: true }), mark: true },
                { key: 'nonveg', label: 'Non-veg', type: 'radio', checked: !form.isVeg, onChange: () => setForm({ ...form, isVeg: false }), mark: false },
                { key: 'special', label: "Today's special", type: 'checkbox', checked: form.isSpecial, onChange: set('isSpecial') },
                { key: 'stock', label: 'In stock', type: 'checkbox', checked: form.isAvailable, onChange: set('isAvailable') }
              ].map((opt) => (
                <label key={opt.key}
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-sm font-medium transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand-600 ${
                    opt.checked ? 'border-ink bg-ink text-cream' : 'border-gray-300 bg-white text-gray-700 hover:border-ink'
                  }`}>
                  <input type={opt.type} name={opt.type === 'radio' ? 'isVeg' : opt.key} className="sr-only" checked={opt.checked} onChange={opt.onChange} />
                  {opt.mark !== undefined && <VegMark isVeg={opt.mark} />}
                  {opt.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label className="field-label" htmlFor="photo">Photo (max 5 MB)</label>
            <div className="flex items-center gap-4">
              <input id="photo" type="file" accept="image/*" className="input-field" onChange={(e) => setPhoto(e.target.files[0] || null)} />
              {form.itemPhotoUrl && !photo && <img src={form.itemPhotoUrl} alt="" className="h-12 w-12 object-cover rounded" />}
            </div>
          </div>

          {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

          <div className="flex gap-4 pt-2">
            <button type="submit" disabled={saving} className="flex-1 btn-primary disabled:opacity-50">
              {saving ? 'Saving...' : isEditing ? 'Update item' : 'Add item'}
            </button>
            <button type="button" onClick={onClose} className="flex-1 btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default MenuItemModal
