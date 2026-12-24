import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { menuService } from '../../../firebase/services'
import { useToast } from '../../../contexts/ToastContext'
import { effectivePrice, errorMessage, formatPrice } from '../../../lib/format'
import VegMark from '../../../components/VegMark'
import MenuItemModal, { EMPTY_ITEM } from './MenuItemModal'
import SectionHeader from '../../../components/SectionHeader'
import Toggle from '../../../components/Toggle'
import { Edit, Plus, Search, Star, Trash2, Utensils } from 'lucide-react'

const MenuTab = ({ hotelId, limits }) => {
  const { addToast } = useToast()
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null) // null | { item, isEditing }
  const [search, setSearch] = useState('')

  const load = useCallback(async () => {
    try {
      setItems(await menuService.getMenuItems(hotelId))
    } catch (err) {
      addToast(errorMessage(err), 'error')
    } finally {
      setLoading(false)
    }
  }, [hotelId, addToast])

  useEffect(() => { load() }, [load])

  const grouped = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items
      .filter((i) => !term || i.itemName.toLowerCase().includes(term) || i.category.toLowerCase().includes(term))
      .reduce((acc, item) => ({ ...acc, [item.category]: [...(acc[item.category] || []), item] }), {})
  }, [items, search])

  const openNew = () => {
    if (items.length >= limits.maxMenuItems) {
      addToast(`Your plan allows ${limits.maxMenuItems} menu items`, 'warning')
      return
    }
    setEditing({ item: EMPTY_ITEM, isEditing: false })
  }

  const handleSave = async (data, photo) => {
    try {
      const itemPhotoUrl = photo ? await menuService.uploadMenuItemPhoto(hotelId, photo) : data.itemPhotoUrl
      const payload = { ...data, itemPhotoUrl }
      if (editing.isEditing) {
        await menuService.updateMenuItem(editing.item.id, payload)
      } else {
        await menuService.addMenuItem(hotelId, payload)
      }
      addToast(editing.isEditing ? 'Item updated' : 'Item added', 'success')
      await load()
      return true
    } catch (err) {
      addToast(err?.code ? errorMessage(err) : err.message, 'error')
      return false
    }
  }

  const toggleStock = async (item) => {
    try {
      await menuService.setAvailability(item.id, !item.isAvailable)
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, isAvailable: !i.isAvailable } : i)))
    } catch (err) {
      addToast(errorMessage(err), 'error')
    }
  }

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${item.itemName}"?`)) return
    try {
      await menuService.deleteMenuItem(item.id)
      setItems((prev) => prev.filter((i) => i.id !== item.id))
      addToast('Item deleted', 'success')
    } catch (err) {
      addToast(errorMessage(err), 'error')
    }
  }

  if (loading) return <div className="skeleton h-40 w-full" />

  return (
    <div>
      <SectionHeader
        title="Menu"
        description={`${items.length} of ${limits.maxMenuItems} items · ${items.filter((i) => !i.isAvailable).length} out of stock`}
      >
        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input type="search" className="input-field pl-10" placeholder="Search dishes or categories" value={search}
            onChange={(e) => setSearch(e.target.value)} aria-label="Search menu" />
        </div>
        <button onClick={openNew} className="btn-primary">
          <Plus className="mr-1.5 h-4 w-4" /> Add item
        </button>
      </SectionHeader>

      {items.length === 0 ? (
        <div className="card flex flex-col items-center py-16 text-center">
          <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-saffron/20"><Utensils className="h-7 w-7 text-amber-900" /></span>
          <p className="font-display text-2xl font-bold">No dishes yet</p>
          <p className="mt-1 mb-6 text-gray-600">Add your first dish to publish your menu.</p>
          <button onClick={openNew} className="btn-primary"><Plus className="mr-1.5 h-4 w-4" /> Add your first item</button>
        </div>
      ) : Object.keys(grouped).length === 0 ? (
        <p className="card text-center text-gray-600">No dishes match “{search}”.</p>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, list]) => (
            <section key={category} aria-label={category}>
              <h3 className="mb-3 flex items-baseline gap-2 text-xl font-bold">
                {category} <span className="font-body text-sm font-medium text-gray-500">{list.length}</span>
              </h3>
              <ul className="divide-y divide-gray-200 overflow-hidden rounded-2xl border border-gray-200 bg-cream">
                {list.map((item) => (
                  <li key={item.id} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 sm:grid-cols-[56px_minmax(0,1fr)_110px_150px_auto]">
                    <div className="h-14 w-14 overflow-hidden rounded-xl bg-gray-100">
                      {item.itemPhotoUrl
                        ? <img src={item.itemPhotoUrl} alt="" loading="lazy" className={`h-full w-full object-cover ${item.isAvailable ? '' : 'grayscale'}`} />
                        : <div className="grid h-full w-full place-items-center"><Utensils className="h-5 w-5 text-gray-400" /></div>}
                    </div>
                    <div className="min-w-0">
                      <p className="flex items-center gap-2">
                        <VegMark isVeg={item.isVeg} />
                        <span className={`truncate font-semibold ${item.isAvailable ? '' : 'text-gray-500'}`}>{item.itemName}</span>
                        {item.isSpecial && <span className="badge bg-saffron/25 text-amber-900"><Star className="h-3 w-3 fill-current" /> Special</span>}
                      </p>
                      {item.description && <p className="mt-0.5 truncate text-sm text-gray-500">{item.description}</p>}
                    </div>
                    <p className="col-start-2 text-left sm:col-start-auto sm:text-right">
                      <span className="font-semibold">{formatPrice(effectivePrice(item))}</span>
                      {effectivePrice(item) !== item.price && <span className="ml-2 text-sm text-gray-400 line-through sm:ml-0 sm:block">{formatPrice(item.price)}</span>}
                    </p>
                    <div className="col-start-2 sm:col-start-auto">
                      <Toggle checked={item.isAvailable} onChange={() => toggleStock(item)} label={item.isAvailable ? 'In stock' : 'Sold out'} />
                    </div>
                    <div className="col-start-2 flex gap-1 sm:col-start-auto sm:justify-end">
                      <button onClick={() => setEditing({ item, isEditing: true })} className="icon-btn" aria-label={`Edit ${item.itemName}`} title="Edit">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button onClick={() => handleDelete(item)} className="icon-btn hover:!bg-brand-50 hover:!text-brand-700" aria-label={`Delete ${item.itemName}`} title="Delete">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {editing && (
        <MenuItemModal initial={editing.item} isEditing={editing.isEditing} onSave={handleSave} onClose={() => setEditing(null)} />
      )}
    </div>
  )
}

export default MenuTab
