import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { signInWithEmailAndPassword, signOut } from 'firebase/auth'
import { auth } from '../../firebase/config'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { errorMessage } from '../../lib/format'
import AuthShell from '../../components/AuthShell'
import Field from '../../components/Field'
import { Lock, Mail, ShieldCheck } from 'lucide-react'

const Aside = () => (
  <>
    <ShieldCheck className="mb-6 h-10 w-10 text-saffron" />
    <h2 className="font-display text-5xl font-bold leading-[1.02]">
      Platform <em className="font-medium text-saffron">administration.</em>
    </h2>
    <p className="mt-6 text-cream/70">Review new restaurants, manage plans and keep the platform trustworthy.</p>
  </>
)

const AdminLogin = () => {
  const [credentials, setCredentials] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { userRole, refreshProfile } = useAuth()
  const { addToast } = useToast()

  useEffect(() => {
    if (userRole === 'admin') navigate('/admin/dashboard', { replace: true })
  }, [userRole, navigate])

  const handleChange = (e) => setCredentials({ ...credentials, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await signInWithEmailAndPassword(auth, credentials.email.trim(), credentials.password)
      if ((await refreshProfile()) !== 'admin') {
        await signOut(auth)
        addToast('This account is not an admin', 'error')
        return
      }
      addToast('Welcome back', 'success')
      navigate('/admin/dashboard')
    } catch (error) {
      addToast(errorMessage(error), 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Admin"
      title="Admin sign in"
      subtitle="Restricted to Scan2Serves staff."
      aside={<Aside />}
      footer={<Link to="/" className="font-semibold text-brand-600 hover:text-brand-800">← Back to home</Link>}
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field id="email" name="email" type="email" label="Email" icon={Mail} autoComplete="email" required
          placeholder="admin@scan2serves.com" value={credentials.email} onChange={handleChange} />
        <Field id="password" name="password" type="password" label="Password" icon={Lock} autoComplete="current-password" required
          placeholder="••••••••" value={credentials.password} onChange={handleChange} />
        <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base">
          {loading ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}

export default AdminLogin
