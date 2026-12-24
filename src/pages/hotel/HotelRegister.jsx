import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { createUserWithEmailAndPassword, deleteUser } from 'firebase/auth'
import { auth } from '../../firebase/config'
import { hotelService } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { errorMessage } from '../../lib/format'
import AuthShell from '../../components/AuthShell'
import Field from '../../components/Field'
import { ArrowRight, Building, Check, FileText, Lock, Mail, MapPin, Phone, User } from 'lucide-react'

const NEXT_STEPS = [
  'We review your registration, usually within 24 hours',
  'Add your dishes, photos and offers',
  'Print a QR poster for each table and start taking orders'
]

const Aside = () => (
  <>
    <p className="eyebrow !text-saffron mb-4">Free to start</p>
    <h2 className="font-display text-5xl font-bold leading-[1.02]">
      Your menu, <em className="font-medium text-saffron">on every table</em> by tonight.
    </h2>
    <ul className="mt-8 space-y-4">
      {NEXT_STEPS.map((step, i) => (
        <li key={step} className="flex gap-4 text-cream/80">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-cream/30 font-mono text-xs text-saffron">{i + 1}</span>
          {step}
        </li>
      ))}
    </ul>
  </>
)

const SectionTitle = ({ children }) => (
  <h2 className="mb-4 font-body text-xs font-semibold uppercase tracking-[0.2em] text-gray-500">{children}</h2>
)

const HotelRegister = () => {
  const [formData, setFormData] = useState({
    hotelName: '', ownerName: '', email: '', password: '', phone: '', address: '', description: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { refreshProfile } = useAuth()
  const { addToast } = useToast()

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    let createdUser = null
    try {
      const { user } = await createUserWithEmailAndPassword(auth, formData.email.trim(), formData.password)
      createdUser = user
      await hotelService.createHotel(user.uid, formData)
      await refreshProfile()
      addToast('Registration successful! Please wait for admin approval.', 'success')
      navigate('/hotel/dashboard')
    } catch (error) {
      // Roll back the auth account so the owner can retry with the same email.
      if (createdUser) await deleteUser(createdUser).catch(() => {})
      addToast(errorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      wide
      eyebrow="Register"
      title="Register your restaurant"
      subtitle="Create your account. We'll review it and get you live quickly."
      aside={<Aside />}
      footer={<>Already registered? <Link to="/hotel/login" className="font-semibold text-brand-600 hover:text-brand-800">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-8">
        <section>
          <SectionTitle>Restaurant</SectionTitle>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="hotelName" name="hotelName" label="Restaurant name" icon={Building} required maxLength={100}
              placeholder="Spice Garden" value={formData.hotelName} onChange={handleChange} />
            <Field id="phone" name="phone" type="tel" label="Phone" icon={Phone} required maxLength={20}
              placeholder="+91 98765 43210" value={formData.phone} onChange={handleChange} />
            <Field id="address" name="address" as="textarea" rows={2} label="Address" icon={MapPin} required maxLength={300}
              className="sm:col-span-2" placeholder="Street, area, city" value={formData.address} onChange={handleChange} />
            <Field id="description" name="description" as="textarea" rows={3} label="About your restaurant" icon={FileText} required maxLength={1000}
              className="sm:col-span-2" placeholder="Cuisine, speciality, ambience…" value={formData.description} onChange={handleChange} />
          </div>
        </section>

        <section>
          <SectionTitle>Owner account</SectionTitle>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="ownerName" name="ownerName" label="Your name" icon={User} required maxLength={100}
              autoComplete="name" value={formData.ownerName} onChange={handleChange} />
            <Field id="email" name="email" type="email" label="Email" icon={Mail} required autoComplete="email"
              placeholder="you@restaurant.com" value={formData.email} onChange={handleChange} />
            <Field id="password" name="password" type="password" label="Password" icon={Lock} required minLength={6}
              autoComplete="new-password" hint="At least 6 characters" className="sm:col-span-2"
              value={formData.password} onChange={handleChange} />
          </div>
        </section>

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-center gap-2 text-sm text-gray-600">
            <Check className="h-4 w-4 text-leaf" /> Free plan · no card needed
          </p>
          <button type="submit" disabled={loading} className="btn-primary py-3 text-base sm:px-8">
            {loading ? 'Creating account…' : <>Create account <ArrowRight className="ml-2 h-4 w-4" /></>}
          </button>
        </div>
      </form>
    </AuthShell>
  )
}

export default HotelRegister
