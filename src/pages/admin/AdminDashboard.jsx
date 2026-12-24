import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { adminService, hotelService } from '../../firebase/services'
import { errorMessage, formatDateTime } from '../../lib/format'
import AppHeader from '../../components/AppHeader'
import SectionHeader from '../../components/SectionHeader'
import HotelDetailModal from './HotelDetailModal'
import { Building, CheckCircle, Clock, Eye, Power, RotateCcw, Search, ShoppingBag, XCircle } from 'lucide-react'

const STATUS_STYLE = {
  approved: 'bg-leaf/15 text-leaf',
  pending: 'bg-saffron/25 text-amber-900',
  rejected: 'bg-brand-100 text-brand-800'
}

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Pending' },
  { id: 'approved', label: 'Approved' },
  { id: 'rejected', label: 'Rejected' }
]

const Stat = ({ icon: Icon, label, value, hint, tone, index = 0 }) => (
  <div style={{ '--i': index }} className="card card-hover flex animate-stagger items-center gap-4 !p-5">
    <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" /></span>
    <div className="min-w-0">
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-gray-500">{label}</p>
      <p className="font-display text-3xl font-bold leading-tight">{value}</p>
      {hint && <p className="truncate text-xs text-gray-500">{hint}</p>}
    </div>
  </div>
)

/** Action buttons for one hotel; `compact` renders icon buttons for the table. */
const HotelActions = ({ hotel, onApprove, onReject, onDeactivate, onReactivate, compact }) => {
  const btn = (label, Icon, onClick, style) =>
    compact ? (
      <button key={label} onClick={onClick} className={`icon-btn ${style}`} aria-label={`${label} ${hotel.hotelName}`} title={label}>
        <Icon className="h-4 w-4" />
      </button>
    ) : (
      <button key={label} onClick={onClick} className={label === 'Reject' || label === 'Deactivate' ? 'btn-danger' : 'btn-primary'}>
        <Icon className="mr-2 h-4 w-4" /> {label}
      </button>
    )

  const list = []
  if (hotel.approvalStatus !== 'approved') list.push(btn('Approve', CheckCircle, () => onApprove(hotel), 'hover:!bg-leaf/15 hover:!text-leaf'))
  if (hotel.approvalStatus === 'pending') list.push(btn('Reject', XCircle, () => onReject(hotel), 'hover:!bg-brand-50 hover:!text-brand-700'))
  if (hotel.approvalStatus === 'approved' && hotel.isActive) list.push(btn('Deactivate', Power, () => onDeactivate(hotel), 'hover:!bg-brand-50 hover:!text-brand-700'))
  if (hotel.approvalStatus === 'approved' && !hotel.isActive) list.push(btn('Reactivate', RotateCcw, () => onReactivate(hotel), 'hover:!bg-leaf/15 hover:!text-leaf'))
  return list
}

const AdminDashboard = () => {
  const [hotels, setHotels] = useState([])
  const [platform, setPlatform] = useState(null)
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()
  const { logout } = useAuth()
  const { addToast } = useToast()

  const fetchHotels = useCallback(async () => {
    try {
      setHotels(await hotelService.getAllHotels())
    } catch (error) {
      addToast(errorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }, [addToast])

  useEffect(() => {
    fetchHotels()
    adminService.getPlatformStats(30).then(setPlatform).catch(() => setPlatform(null))
  }, [fetchHotels])

  const visible = useMemo(() => {
    const term = search.trim().toLowerCase()
    return hotels.filter((h) =>
      (filter === 'all' || h.approvalStatus === filter) &&
      (!term || [h.hotelName, h.ownerName, h.email, h.phone].some((f) => (f || '').toLowerCase().includes(term)))
    )
  }, [hotels, filter, search])

  const counts = useMemo(() => ({
    all: hotels.length,
    pending: hotels.filter((h) => h.approvalStatus === 'pending').length,
    approved: hotels.filter((h) => h.approvalStatus === 'approved').length,
    rejected: hotels.filter((h) => h.approvalStatus === 'rejected').length,
    live: hotels.filter((h) => h.approvalStatus === 'approved' && h.isActive).length,
    pro: hotels.filter((h) => h.plan === 'pro').length
  }), [hotels])

  const runAction = async (action, message) => {
    try {
      await action()
      addToast(message, 'success')
      setSelected(null)
      fetchHotels()
    } catch (error) {
      addToast(errorMessage(error), 'error')
    }
  }

  const actionHandlers = {
    onApprove: (h) => runAction(() => adminService.setHotelStatus(h.id, 'approved'), `${h.hotelName} approved`),
    onReject: (h) => runAction(() => adminService.setHotelStatus(h.id, 'rejected'), `${h.hotelName} rejected`),
    onDeactivate: (h) => {
      if (!window.confirm(`Deactivate ${h.hotelName}? Its menu will be hidden from customers.`)) return
      runAction(() => adminService.setHotelActive(h.id, false), `${h.hotelName} deactivated`)
    },
    onReactivate: (h) => runAction(() => adminService.setHotelActive(h.id, true), `${h.hotelName} reactivated`)
  }
  const handlePlan = (h, plan) => runAction(() => adminService.setHotelPlan(h.id, plan), `${h.hotelName} moved to ${plan === 'pro' ? 'Pro' : 'Free'}`)

  const handleLogout = async () => {
    await logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-screen bg-paper">
      <AppHeader title="Admin" subtitle="Platform administration" onLogout={handleLogout} homeTo="/admin/dashboard" />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat icon={Building} label="Restaurants" value={counts.all} hint={`${counts.pro} on Pro`} tone="bg-gray-200 text-ink" />
          <Stat index={1} icon={Clock} label="Awaiting review" value={counts.pending} hint="Approve or reject below" tone="bg-saffron/25 text-amber-900" />
          <Stat index={2} icon={CheckCircle} label="Live now" value={counts.live} hint="Approved and active" tone="bg-leaf/15 text-leaf" />
          <Stat index={3} icon={ShoppingBag} label="Orders · 30 days" value={platform ? platform.orders : '—'} hint={platform ? `${platform.feedback} reviews` : 'Loading…'} tone="bg-brand-100 text-brand-700" />
        </div>

        <SectionHeader title="Restaurants" description="Review registrations, control visibility and set plans.">
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input type="search" className="input-field pl-10" placeholder="Search name, owner, email, phone"
              value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search restaurants" />
          </div>
        </SectionHeader>

        <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <button key={f.id} onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${
                filter === f.id ? 'border-ink bg-ink text-cream' : 'border-gray-300 bg-cream text-gray-700 hover:border-ink'
              }`}>
              {f.label}
              <span className={`rounded-full px-1.5 text-xs ${filter === f.id ? 'bg-cream/20' : 'bg-gray-200'}`}>{counts[f.id]}</span>
            </button>
          ))}
        </div>

        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-cream">
          {loading ? (
            <div className="space-y-3 p-6">{[0, 1, 2].map((i) => <div key={i} className="skeleton h-14" />)}</div>
          ) : visible.length === 0 ? (
            <p className="p-10 text-center text-gray-600">No restaurants match this view.</p>
          ) : (
            <>
            <ul className="divide-y divide-gray-200 md:hidden">
              {visible.map((hotel, i) => (
                <li key={hotel.id} style={{ '--i': Math.min(i, 10) }} className="animate-stagger space-y-3 p-4">
                  <div className="flex items-center gap-3">
                    <img src={hotel.profilePhotoUrl || '/placeholder-hotel.svg'} alt="" className="h-11 w-11 shrink-0 rounded-xl object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-semibold text-ink">{hotel.hotelName}</p>
                      <p className="truncate text-xs text-gray-500">{hotel.ownerName} · {hotel.email}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`badge capitalize ${STATUS_STYLE[hotel.approvalStatus] || 'bg-gray-100 text-gray-600'}`}>{hotel.approvalStatus}</span>
                    {!hotel.isActive && <span className="badge bg-gray-200 text-gray-600">Inactive</span>}
                    <select value={hotel.plan || 'free'} onChange={(e) => handlePlan(hotel, e.target.value)}
                      className="input-field !w-auto !py-1 !text-xs" aria-label={`Plan for ${hotel.hotelName}`}>
                      <option value="free">Free</option>
                      <option value="pro">Pro</option>
                    </select>
                    <div className="ml-auto flex items-center gap-1">
                      <button onClick={() => setSelected(hotel)} className="icon-btn" aria-label={`View ${hotel.hotelName}`} title="View details">
                        <Eye className="h-4 w-4" />
                      </button>
                      <HotelActions hotel={hotel} compact {...actionHandlers} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full text-sm">
                <thead className="border-b border-gray-200 bg-gray-100/70 text-left text-xs font-semibold uppercase tracking-[0.12em] text-gray-500">
                  <tr>
                    <th scope="col" className="px-5 py-3">Restaurant</th>
                    <th scope="col" className="px-5 py-3">Owner</th>
                    <th scope="col" className="px-5 py-3">Status</th>
                    <th scope="col" className="px-5 py-3">Plan</th>
                    <th scope="col" className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {visible.map((hotel, i) => (
                    <tr key={hotel.id} style={{ '--i': Math.min(i, 10) }} className="animate-stagger align-middle transition-colors hover:bg-white/60">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <img src={hotel.profilePhotoUrl || '/placeholder-hotel.svg'} alt="" className="h-10 w-10 shrink-0 rounded-xl object-cover" />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">{hotel.hotelName}</p>
                            <p className="truncate text-xs text-gray-500">{formatDateTime(hotel.createdAt)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <p className="text-ink">{hotel.ownerName}</p>
                        <p className="text-xs text-gray-500">{hotel.email}</p>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          <span className={`badge capitalize ${STATUS_STYLE[hotel.approvalStatus] || 'bg-gray-100 text-gray-600'}`}>{hotel.approvalStatus}</span>
                          {!hotel.isActive && <span className="badge bg-gray-200 text-gray-600">Inactive</span>}
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <select value={hotel.plan || 'free'} onChange={(e) => handlePlan(hotel, e.target.value)}
                          className="input-field !w-auto !py-1.5 !text-xs" aria-label={`Plan for ${hotel.hotelName}`}>
                          <option value="free">Free</option>
                          <option value="pro">Pro</option>
                        </select>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button onClick={() => setSelected(hotel)} className="icon-btn" aria-label={`View ${hotel.hotelName}`} title="View details">
                            <Eye className="h-4 w-4" />
                          </button>
                          <HotelActions hotel={hotel} compact {...actionHandlers} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </div>
      </main>

      {selected && (
        <HotelDetailModal
          hotel={selected}
          onClose={() => setSelected(null)}
          actions={<HotelActions hotel={selected} {...actionHandlers} />}
        />
      )}
    </div>
  )
}

export default AdminDashboard
