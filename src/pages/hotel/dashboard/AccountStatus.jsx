import React from 'react'
import { Clock, XCircle, PowerOff } from 'lucide-react'

const STATES = {
  pending: {
    icon: Clock,
    color: 'bg-saffron/25 text-amber-900',
    title: 'Registration under review',
    text: 'Our team is reviewing your restaurant. You will get access to your dashboard once approved, usually within 24 hours.'
  },
  rejected: {
    icon: XCircle,
    color: 'bg-brand-100 text-brand-700',
    title: 'Registration not approved',
    text: 'Your registration was not approved. Please contact support for details.'
  },
  inactive: {
    icon: PowerOff,
    color: 'bg-gray-200 text-ink',
    title: 'Account deactivated',
    text: 'Your restaurant has been deactivated and your menu is hidden from customers. Please contact support.'
  }
}

const AccountStatus = ({ hotel, onLogout }) => {
  const state = hotel.approvalStatus !== 'approved' ? STATES[hotel.approvalStatus] || STATES.pending : STATES.inactive
  const Icon = state.icon
  return (
    <div className="grain flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="card w-full max-w-md animate-sheet !p-8 text-center">
        <span className={`mx-auto mb-5 grid h-16 w-16 animate-pop place-items-center rounded-2xl ${state.color}`}><Icon className="h-8 w-8" /></span>
        <h1 className="mb-2 text-2xl font-bold">{state.title}</h1>
        <p className="text-gray-600 mb-2">{state.text}</p>
        <p className="text-sm text-gray-500 mb-6">{hotel.hotelName} · {hotel.email}</p>
        <button onClick={onLogout} className="btn-secondary">Sign out</button>
      </div>
    </div>
  )
}

export default AccountStatus
