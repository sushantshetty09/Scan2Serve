import React, { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { hotelService } from '../../firebase/services'
import { useLiveOrders } from '../../hooks/useLiveOrders'
import { ACTIVE_ORDER_STATUSES, PLAN_LIMITS } from '../../lib/constants'
import { errorMessage } from '../../lib/format'
import AccountStatus from './dashboard/AccountStatus'
import OrdersTab from './dashboard/OrdersTab'
import MenuTab from './dashboard/MenuTab'
import AnalyticsTab from './dashboard/AnalyticsTab'
import FeedbackTab from './dashboard/FeedbackTab'
import TablesTab from './dashboard/TablesTab'
import ProfileTab from './dashboard/ProfileTab'
import FramesTab from './dashboard/FramesTab'
import AppHeader from '../../components/AppHeader'
import { menuUrl } from '../../lib/urls'
import { Bell, BarChart3, ExternalLink, Eye, MessageSquare, QrCode, Settings, Utensils } from 'lucide-react'

const TABS = [
  { id: 'orders', label: 'Live Orders', icon: Bell },
  { id: 'menu', label: 'Menu', icon: Utensils },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'feedback', label: 'Feedback', icon: MessageSquare },
  { id: 'tables', label: 'Tables & QR', icon: QrCode },
  { id: 'profile', label: 'Profile', icon: Settings },
  { id: 'frames', label: 'Menu Style', icon: Eye }
]

const HotelDashboard = () => {
  const { currentUser, hotel, setHotel, logout } = useAuth()
  const { addToast } = useToast()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = TABS.some((t) => t.id === searchParams.get('tab')) ? searchParams.get('tab') : 'orders'
  const setActiveTab = (id) => setSearchParams(id === 'orders' ? {} : { tab: id }, { replace: true })
  const tabBarRef = useRef(null)
  const [pill, setPill] = useState({ left: 0, width: 0 })

  // Measures the active tab so the ink pill can slide under it.
  useLayoutEffect(() => {
    const measure = () => {
      const el = tabBarRef.current?.querySelector(`[data-tab="${activeTab}"]`)
      if (!el) return
      const next = { left: el.offsetLeft, width: el.offsetWidth }
      setPill((prev) => (prev.left === next.left && prev.width === next.width ? prev : next))
    }
    measure()
    document.fonts?.ready.then(measure)
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  })

  const isLive = hotel?.approvalStatus === 'approved' && hotel?.isActive
  const { orders, requests, error } = useLiveOrders(currentUser?.uid, isLive)
  const activeCount = orders.filter((o) => ACTIVE_ORDER_STATUSES.includes(o.status)).length + requests.length

  const reloadHotel = useCallback(async () => {
    setHotel(await hotelService.getHotel(currentUser.uid))
  }, [currentUser, setHotel])

  /** Update hotel fields and refresh local state. Returns true on success. */
  const saveHotel = useCallback(async (data, successMessage) => {
    try {
      await hotelService.updateHotel(currentUser.uid, data)
      await reloadHotel()
      if (successMessage) addToast(successMessage, 'success')
      return true
    } catch (err) {
      addToast(err?.message && !err.code ? err.message : errorMessage(err), 'error')
      return false
    }
  }, [currentUser, reloadHotel, addToast])

  const handleLogout = async () => {
    await logout()
    navigate('/hotel/login')
  }

  if (!hotel) return null
  if (!isLive) return <AccountStatus hotel={hotel} onLogout={handleLogout} />

  const limits = PLAN_LIMITS[hotel.plan] || PLAN_LIMITS.free
  const tabProps = { hotel, hotelId: currentUser.uid, saveHotel, limits }

  const paused = hotel.acceptingOrders === false

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader
        title={hotel.hotelName}
        subtitle={`${limits.label} plan · ${paused ? 'Ordering paused' : 'Accepting orders'}`}
        avatarUrl={hotel.profilePhotoUrl}
        onLogout={handleLogout}
        homeTo="/hotel/dashboard"
        actions={
          <a href={menuUrl(hotel.qrCodeId)} target="_blank" rel="noreferrer" className="btn-secondary hidden md:inline-flex">
            <ExternalLink className="mr-2 h-4 w-4" /> View live menu
          </a>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <nav className="-mx-4 mb-8 overflow-x-auto px-4 sm:mx-0 sm:px-0" aria-label="Dashboard sections">
          <div ref={tabBarRef} className="relative inline-flex min-w-max gap-1 rounded-2xl border border-gray-200 bg-cream p-1">
            <span aria-hidden="true" className="absolute bottom-1 left-0 top-1 rounded-xl bg-ink shadow-sm transition-[transform,width] duration-500 ease-out-expo"
              style={{ width: pill.width, transform: `translateX(${pill.left}px)`, opacity: pill.width ? 1 : 0 }} />
            {TABS.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id
              return (
                <button
                  key={id}
                  data-tab={id}
                  onClick={() => setActiveTab(id)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-600 ${
                    active ? 'text-cream' : 'text-gray-600 hover:bg-gray-100 hover:text-ink'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                  {id === 'orders' && activeCount > 0 && (
                    <span key={activeCount} className={`min-w-[1.25rem] animate-bump rounded-full px-1.5 text-center text-xs ${active ? 'bg-saffron text-ink' : 'bg-brand-600 text-cream'}`}>
                      {activeCount}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </nav>

        <div key={activeTab} className="animate-page">
        {activeTab === 'orders' && <OrdersTab orders={orders} requests={requests} error={error} {...tabProps} />}
        {activeTab === 'menu' && <MenuTab {...tabProps} />}
        {activeTab === 'analytics' && <AnalyticsTab {...tabProps} />}
        {activeTab === 'feedback' && <FeedbackTab {...tabProps} />}
        {activeTab === 'tables' && <TablesTab {...tabProps} />}
        {activeTab === 'profile' && <ProfileTab {...tabProps} />}
        {activeTab === 'frames' && <FramesTab {...tabProps} />}
        </div>
      </div>
    </div>
  )
}

export default HotelDashboard
