import React, { useEffect, useMemo, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { hotelService, menuService, orderService, serviceRequestService, statsService } from '../../firebase/services'
import { useToast } from '../../contexts/ToastContext'
import { useStoredState } from '../../hooks/useStoredState'
import { cartCount, cartTotal, updateCartLine } from '../../lib/analytics'
import { SERVICE_REQUEST_COOLDOWN_MS, SERVICE_REQUEST_TYPES } from '../../lib/constants'
import { effectivePrice, errorMessage, formatPrice } from '../../lib/format'
import PageLoader from '../../components/PageLoader'
import { Frame, themeFor } from './frames'
import MenuItemRow from './MenuItemRow'
import CartSheet from './CartSheet'
import OrderTracker from './OrderTracker'
import InfoPanel from './InfoPanel'
import { BellRing, Building, Info, Receipt, Search, ShoppingBag, Utensils } from 'lucide-react'

const ORDER_MEMORY_MS = 12 * 60 * 60 * 1000

const CustomerMenu = () => {
  const { hotelQrId } = useParams()
  const [searchParams] = useSearchParams()
  const { addToast } = useToast()

  const [hotel, setHotel] = useState(null)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('menu')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [vegOnly, setVegOnly] = useState(false)
  const [showCart, setShowCart] = useState(false)
  const [placing, setPlacing] = useState(false)

  const [cart, setCart] = useStoredState(`s2s_cart_${hotelQrId}`, [])
  const [myOrders, setMyOrders] = useStoredState(`s2s_orders_${hotelQrId}`, [])
  const [tableNumber, setTableNumber] = useStoredState(`s2s_table_${hotelQrId}`, '', 'session')
  const [lastRequest, setLastRequest] = useStoredState(`s2s_req_${hotelQrId}`, {}, 'session')

  // A table QR (?table=5) always wins over a remembered table.
  useEffect(() => {
    const fromQr = searchParams.get('table')
    if (fromQr && /^[A-Za-z0-9-]{1,10}$/.test(fromQr)) setTableNumber(fromQr)
  }, [searchParams, setTableNumber])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      try {
        const found = await hotelService.getHotelByQrId(hotelQrId)
        if (cancelled || !found) return
        setHotel(found)
        document.title = `${found.hotelName} · Menu`
        const menu = await menuService.getMenuItems(found.id)
        if (!cancelled) setItems(menu)
        statsService.recordScan(found.id).catch(() => {})
      } catch (err) {
        if (!cancelled) addToast(errorMessage(err), 'error')
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [hotelQrId, addToast])

  // Keep the cart in line with the live menu: drop sold-out items, refresh prices.
  const liveCart = useMemo(() => {
    if (!items.length) return cart
    const byId = new Map(items.map((i) => [i.id, i]))
    return cart
      .filter((l) => byId.get(l.itemId)?.isAvailable)
      .map((l) => ({ ...l, name: byId.get(l.itemId).itemName, price: effectivePrice(byId.get(l.itemId)) }))
  }, [cart, items])

  const recentOrders = useMemo(
    () => myOrders.filter((o) => Date.now() - o.placedAt < ORDER_MEMORY_MS),
    [myOrders]
  )

  const visibleItems = useMemo(() => {
    const term = search.trim().toLowerCase()
    return items.filter((i) =>
      (category === 'all' || (category === 'specials' ? i.isSpecial : i.category === category)) &&
      (!vegOnly || i.isVeg) &&
      (!term || i.itemName.toLowerCase().includes(term) || (i.description || '').toLowerCase().includes(term))
    )
  }, [items, category, search, vegOnly])

  const grouped = useMemo(
    () => visibleItems.reduce((acc, item) => ({ ...acc, [item.category]: [...(acc[item.category] || []), item] }), {}),
    [visibleItems]
  )
  const categories = useMemo(() => [...new Set(items.map((i) => i.category))], [items])
  const hasSpecials = items.some((i) => i.isSpecial && i.isAvailable)

  if (loading) return <PageLoader label="Loading menu..." />

  if (!hotel) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-paper p-6">
        <div className="text-center">
          <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Menu not available</h1>
          <p className="text-gray-600">This QR code is invalid or the restaurant is not currently active.</p>
        </div>
      </div>
    )
  }

  const theme = themeFor(hotel.frameStyle)
  const canOrder = hotel.acceptingOrders !== false
  const quantityOf = (id) => liveCart.find((l) => l.itemId === id)?.quantity || 0

  const changeQuantity = (item, delta) => {
    const line = item.itemId
      ? item
      : { itemId: item.id, name: item.itemName, price: effectivePrice(item), isVeg: item.isVeg }
    setCart((prev) => updateCartLine(prev, line, delta))
  }

  const placeOrder = async ({ customerName, note }) => {
    if (!tableNumber) {
      addToast('Please select your table', 'warning')
      return
    }
    setPlacing(true)
    try {
      const orderId = await orderService.placeOrder({ hotelId: hotel.id, tableNumber, lines: liveCart, customerName, note })
      setMyOrders((prev) => [{ id: orderId, placedAt: Date.now() }, ...prev].slice(0, 5))
      setCart([])
      setShowCart(false)
      addToast('Order placed! The kitchen has received it.', 'success')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      addToast(err?.code === 'permission-denied' ? 'This restaurant is not taking orders right now' : errorMessage(err), 'error')
    } finally {
      setPlacing(false)
    }
  }

  const sendRequest = async (type) => {
    if (!tableNumber) {
      addToast('Please select your table first', 'warning')
      return
    }
    const last = lastRequest[type] || 0
    if (Date.now() - last < SERVICE_REQUEST_COOLDOWN_MS) {
      addToast('Request already sent. Staff will be with you shortly.', 'info')
      return
    }
    try {
      await serviceRequestService.create({ hotelId: hotel.id, tableNumber, type })
      setLastRequest({ ...lastRequest, [type]: Date.now() })
      addToast(`${SERVICE_REQUEST_TYPES[type]}: staff notified`, 'success')
    } catch (err) {
      addToast(errorMessage(err), 'error')
    }
  }

  const count = cartCount(liveCart)

  return (
    <div className="min-h-screen bg-paper pb-28">
      <header className="sticky top-0 z-20 border-b border-gray-200 bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          {hotel.profilePhotoUrl
            ? <img src={hotel.profilePhotoUrl} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
            : <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-ink text-cream"><Building className="h-5 w-5" /></span>}
          <div className="flex-1 min-w-0">
            <h1 className="truncate font-display text-xl font-bold leading-tight text-ink">{hotel.hotelName}</h1>
            <p className="text-xs font-medium text-gray-600">{tableNumber ? `Table ${tableNumber}` : 'Digital menu'}{!canOrder && ' · Ordering paused'}</p>
          </div>
        </div>
        <div className="mx-auto flex max-w-4xl gap-1 px-4">
          {[{ id: 'menu', label: 'Menu', icon: Utensils }, { id: 'info', label: 'Info & Feedback', icon: Info }].map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setActiveTab(id)}
              className={`-mb-px inline-flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-sm font-semibold transition-colors ${activeTab === id ? 'border-brand-600 text-ink' : 'border-transparent text-gray-500 hover:text-ink'}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-4 space-y-4">
        {recentOrders.map((o) => (
          <OrderTracker key={o.id} orderId={o.id} hotelId={hotel.id}
            onDismiss={() => setMyOrders((prev) => prev.filter((p) => p.id !== o.id))} />
        ))}

        {activeTab === 'info' && <InfoPanel hotel={hotel} tableNumber={tableNumber} />}

        {activeTab === 'menu' && (
          <>
            <div className="card space-y-3 !p-4">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                <input type="search" placeholder="Search dishes..." className="input-field pl-10" value={search}
                  onChange={(e) => setSearch(e.target.value)} aria-label="Search dishes" />
              </div>
              <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-leaf/40 bg-cream px-3 py-1.5 text-sm font-semibold text-leaf has-[:checked]:bg-leaf has-[:checked]:text-cream">
                  <input type="checkbox" className="accent-leaf" checked={vegOnly} onChange={(e) => setVegOnly(e.target.checked)} /> Veg only
                </label>
                {['all', ...(hasSpecials ? ['specials'] : []), ...categories].map((c) => (
                  <button key={c} onClick={() => setCategory(c)}
                    className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${category === c ? 'border-ink bg-ink text-cream' : 'border-gray-300 bg-cream text-gray-700 hover:border-ink'}`}>
                    {c === 'all' ? 'All' : c === 'specials' ? "Today's specials" : c}
                  </button>
                ))}
              </div>
            </div>

            <Frame frameStyle={hotel.frameStyle}>
              <h2 className={`text-3xl font-bold text-center mb-6 ${theme.text}`}>Our Menu</h2>
              {visibleItems.length === 0 ? (
                <p className={`text-center py-8 opacity-70 ${theme.text}`}>No dishes found</p>
              ) : (
                Object.entries(grouped).map(([cat, list]) => (
                  <section key={cat} className="mb-8">
                    <h3 className={`text-2xl font-semibold mb-4 ${theme.text}`}>{cat}</h3>
                    <div className="grid gap-3">
                      {list.map((item, i) => (
                        <MenuItemRow key={item.id} index={i} item={item} theme={theme} canOrder={canOrder}
                          quantity={quantityOf(item.id)} onChange={changeQuantity} />
                      ))}
                    </div>
                  </section>
                ))
              )}
            </Frame>
          </>
        )}
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-gray-200 bg-cream/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-8px_24px_rgba(29,22,17,0.08)] backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center gap-2 px-4 py-3">
          {!tableNumber && (
            <select className="input-field !w-32 shrink-0" value="" onChange={(e) => setTableNumber(e.target.value)} aria-label="Select table">
              <option value="">Table?</option>
              {Array.from({ length: hotel.tableCount || 10 }, (_, i) => String(i + 1)).map((t) => <option key={t} value={t}>Table {t}</option>)}
            </select>
          )}
          <button onClick={() => sendRequest('waiter')} className="btn-secondary shrink-0 !px-3" aria-label="Call waiter">
            <BellRing className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">Waiter</span>
          </button>
          <button onClick={() => sendRequest('bill')} className="btn-secondary shrink-0 !px-3" aria-label="Request bill">
            <Receipt className="h-4 w-4 sm:mr-1" /><span className="hidden sm:inline">Bill</span>
          </button>
          {canOrder && count > 0 && (
            <button onClick={() => setShowCart(true)} className="btn-primary min-w-0 flex-1 animate-pop !justify-between !py-3">
              <span className="flex items-center"><ShoppingBag key={count} className="mr-2 h-5 w-5 animate-bump" /> {count} item{count > 1 ? 's' : ''}</span>
              <span className="truncate">{formatPrice(cartTotal(liveCart))} · View</span>
            </button>
          )}
        </div>
      </div>

      {showCart && (
        <CartSheet lines={liveCart} tableNumber={tableNumber} tableCount={hotel.tableCount || 10}
          onTableChange={setTableNumber} onChange={changeQuantity} onClose={() => setShowCart(false)}
          onPlace={placeOrder} placing={placing} />
      )}
    </div>
  )
}

export default CustomerMenu
