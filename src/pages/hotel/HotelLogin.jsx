import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '../../firebase/config'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { errorMessage } from '../../lib/format'
import AuthShell from '../../components/AuthShell'
import Field from '../../components/Field'
import { ArrowRight, Lock, Mail } from 'lucide-react'

const Aside = () => (
  <>
    <p className="eyebrow !text-saffron mb-4">Tonight&apos;s service</p>
    <h2 className="font-display text-5xl font-bold leading-[1.02]">
      Every table, every ticket, <em className="font-medium text-saffron">one screen.</em>
    </h2>
    <p className="mt-6 text-cream/70">See live orders, answer waiter calls and check today&apos;s sales from any phone or tablet.</p>
  </>
)

const HotelLogin = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { userRole, refreshProfile } = useAuth()
  const { addToast } = useToast()

  useEffect(() => {
    if (userRole === 'hotel') navigate('/hotel/dashboard', { replace: true })
  }, [userRole, navigate])

  const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, credentials.email.trim(), credentials.password)
      const role = await refreshProfile()
      if (role !== 'hotel') {
        await signOut(auth)
        addToast('No restaurant is registered with this account', 'error')
        return
      }
      navigate('/hotel/dashboard')
    } catch (error) {
      addToast(errorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = async () => {
    if (!credentials.email) {
      addToast('Enter your email first', 'warning')
      return
    }
    try {
      await sendPasswordResetEmail(auth, credentials.email.trim())
      addToast('Password reset email sent', 'success')
    } catch (error) {
      addToast(errorMessage(error), 'error')
    }
  }

  return (
    <AuthShell
      eyebrow="Restaurant"
      title="Welcome back"
      subtitle="Sign in to manage your menu, orders and tables."
      aside={<Aside />}
      footer={<>New to Scan2Serves? <Link to="/hotel/register" className="font-semibold text-brand-600 hover:text-brand-800">Register your restaurant</Link></>}
    >
      <form onSubmit={handleSubmit} className="space-y-5" noValidate={false}>
        <Field id="email" name="email" type="email" label="Email" icon={Mail} autoComplete="email" required
          placeholder="you@restaurant.com" value={credentials.email} onChange={handleChange} />
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="text-sm font-medium text-gray-700">Password</label>
            <button type="button" onClick={handleReset} className="text-sm font-medium text-brand-600 hover:text-brand-800">
              Forgot password?
            </button>
          </div>
          <Field id="password" name="password" type="password" icon={Lock} autoComplete="current-password" required
            placeholder="••••••••" value={credentials.password} onChange={handleChange} />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
          {loading ? 'Signing in…' : <>Sign in <ArrowRight className="ml-2 h-4 w-4" /></>}
        </button>
      </form>
    </AuthShell>
  )
}

export default HotelLogin
