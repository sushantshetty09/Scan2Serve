import React, { useState } from 'react'
import VegMark from '../../components/VegMark'
import { cartTotal } from '../../lib/analytics'
import { formatPrice } from '../../lib/format'
import { Minus, Plus, X } from 'lucide-react'

const CartSheet = ({ lines, tableNumber, tableCount, onTableChange, onChange, onClose, onPlace, placing }) => {
  const [customerName, setCustomerName] = useState('')
  const [note, setNote] = useState('')
  const total = cartTotal(lines)

  const handleSubmit = (e) => {
    e.preventDefault()
    onPlace({ customerName, note })
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Your order">
      <form onSubmit={handleSubmit} className="modal-panel sm:max-w-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold">Your order</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-gray-400 hover:text-gray-600"><X className="h-6 w-6" /></button>
        </div>

        <ul className="divide-y mb-4">
          {lines.map((line) => (
            <li key={line.itemId} className="py-3 flex items-center gap-3">
              <VegMark isVeg={line.isVeg} />
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{line.name}</p>
                <p className="text-sm text-gray-500">{formatPrice(line.price)}</p>
              </div>
              <div className="flex items-center border rounded-lg">
                <button type="button" onClick={() => onChange(line, -1)} className="p-2" aria-label={`Remove one ${line.name}`}><Minus className="h-4 w-4" /></button>
                <span className="px-2 font-semibold">{line.quantity}</span>
                <button type="button" onClick={() => onChange(line, 1)} className="p-2" aria-label={`Add one ${line.name}`}><Plus className="h-4 w-4" /></button>
              </div>
              <span className="w-20 text-right font-medium">{formatPrice(line.price * line.quantity)}</span>
            </li>
          ))}
        </ul>

        <div className="space-y-3 mb-4">
          <div>
            <label htmlFor="table" className="field-label">Table number *</label>
            <select id="table" required className="input-field" value={tableNumber} onChange={(e) => onTableChange(e.target.value)}>
              <option value="">Select your table</option>
              {Array.from({ length: tableCount }, (_, i) => String(i + 1)).map((t) => (
                <option key={t} value={t}>Table {t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="customerName" className="field-label">Your name (optional)</label>
            <input id="customerName" maxLength={60} className="input-field" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
          </div>
          <div>
            <label htmlFor="note" className="field-label">Cooking instructions (optional)</label>
            <textarea id="note" rows={2} maxLength={300} className="input-field" placeholder="e.g. less spicy, no onion" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>

        <div className="flex justify-between items-center text-lg font-bold mb-1">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
        <p className="text-xs text-gray-500 mb-4">Taxes as applicable. Pay at the counter or to your waiter.</p>

        <button type="submit" disabled={placing || lines.length === 0} className="w-full btn-primary py-3 text-lg disabled:opacity-50">
          {placing ? 'Placing order...' : `Place order · ${formatPrice(total)}`}
        </button>
      </form>
    </div>
  )
}

export default CartSheet
