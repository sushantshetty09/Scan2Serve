import React from 'react'
import VegMark from '../../components/VegMark'
import { SPICE_LEVELS } from '../../lib/constants'
import { effectivePrice, formatPrice } from '../../lib/format'
import { Flame, Minus, Plus, Star } from 'lucide-react'

const MenuItemRow = ({ item, theme, quantity, canOrder, onChange, index = 0 }) => {
  const price = effectivePrice(item)
  const hasOffer = price !== item.price
  return (
    <article style={{ '--i': Math.min(index, 8) }} className={`flex min-w-0 animate-stagger gap-3 rounded-lg border p-3 transition-transform duration-300 ease-out-expo hover:-translate-y-0.5 sm:p-4 ${theme.card} ${item.isAvailable ? '' : 'opacity-60'}`}>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <VegMark isVeg={item.isVeg} />
          <h4 className={`text-base sm:text-lg font-semibold ${theme.text}`}>{item.itemName}</h4>
          {item.isSpecial && (
            <span className="text-xs bg-amber-400 text-amber-950 px-2 py-0.5 rounded-full flex items-center">
              <Star className="h-3 w-3 mr-1 fill-current" /> Special
            </span>
          )}
        </div>
        {item.description && <p className={`text-sm mt-1 opacity-80 ${theme.text}`}>{item.description}</p>}
        <div className={`mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 ${theme.text}`}>
          <span className="font-bold">{formatPrice(price)}</span>
          {hasOffer && <span className="text-sm line-through opacity-60">{formatPrice(item.price)}</span>}
          {item.spiceLevel > 0 && (
            <span className="flex items-center text-xs text-brand-600" title={SPICE_LEVELS[item.spiceLevel]}>
              {Array.from({ length: item.spiceLevel }, (_, i) => <Flame key={i} className="h-3 w-3 fill-current" />)}
            </span>
          )}
        </div>
      </div>

      <div className="flex w-20 shrink-0 flex-col items-center justify-between sm:w-24">
        {item.itemPhotoUrl && (
          <img src={item.itemPhotoUrl} alt={item.itemName} loading="lazy" className="mb-2 h-20 w-20 rounded-lg object-cover sm:w-24" />
        )}
        {!item.isAvailable ? (
          <span className={`text-xs font-semibold ${theme.text}`}>Sold out</span>
        ) : canOrder && (
          quantity > 0 ? (
            <div className="flex animate-pop items-center rounded-lg border bg-white text-gray-900 shadow">
              <button onClick={() => onChange(item, -1)} className="p-2 transition-transform active:scale-75" aria-label={`Remove one ${item.itemName}`}><Minus className="h-4 w-4" /></button>
              <span key={quantity} className="min-w-[1.5rem] animate-bump px-2 text-center font-semibold" aria-live="polite">{quantity}</span>
              <button onClick={() => onChange(item, 1)} className="p-2 transition-transform active:scale-75" aria-label={`Add one ${item.itemName}`}><Plus className="h-4 w-4" /></button>
            </div>
          ) : (
            <button onClick={() => onChange(item, 1)} aria-label={`Add ${item.itemName}`} className={`rounded-lg px-5 py-1.5 text-sm font-semibold shadow transition-transform duration-200 ease-spring hover:scale-105 active:scale-90 ${theme.button}`}>
              ADD
            </button>
          )
        )}
      </div>
    </article>
  )
}

export default MenuItemRow
