import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../../firebase/config'
import { hotelService } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { Building, Lock, Mail, User } from 'lucide-react'

const HotelLogin = () => {
  const [credentials, setCredentials] = useState({
    email: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { setUserRole, setCurrentUser } = useAuth()
  const { addToast } = useToast()

  useEffect(() => {
    // Check if user is already logged in
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      if (user) {
        try {
          const hotel = await hotelService.getHotel(user.uid)
          if (hotel) {
            if (hotel.approvalStatus === 'approved') {
              setUserRole('hotel')
              navigate('/hotel/dashboard')
            } else if (hotel.approvalStatus === 'pending') {
              addToast('Your hotel registration is pending approval', 'warning')
              auth.signOut()
            } else if (hotel.approvalStatus === 'rejected') {
              addToast('Your hotel registration was rejected', 'error')
              auth.signOut()
            }
          }
        } catch (error) {
          console.error('Error checking hotel status:', error)
        }
      }
    })

    return unsubscribe
  }, [navigate, setUserRole, addToast])

  const handleChange = (e) => {
    setCredentials({
      ...credentials,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      // For mock system, find hotel by email instead of Firebase auth
      const hotels = await hotelService.getAllHotels()
      const hotel = hotels.find(h => h.email === credentials.email)
      
      if (!hotel) {
        addToast('Hotel not found. Please register first.', 'error')
        return
      }

      // Create mock user for hotel
      const mockHotelUser = {
        uid: hotel.userId || hotel.id,
        email: credentials.email
      }
      
      // Set auth state
      auth.currentUser = mockHotelUser
      setCurrentUser(mockHotelUser)

      if (hotel.approvalStatus === 'pending') {
        addToast('Your hotel registration is pending approval', 'warning')
        return
      }

      if (hotel.approvalStatus === 'rejected') {
        addToast('Your hotel registration was rejected', 'error')
        return
      }

      if (!hotel.isActive) {
        addToast('Your hotel account has been deactivated', 'error')
        return
      }

      // Success - approved and active
      setUserRole('hotel')
      addToast('Login successful!', 'success')
      navigate('/hotel/dashboard')
    } catch (error) {
      addToast(error.message || 'Login failed', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <div className="mx-auto h-12 w-12 bg-blue-600 rounded-full flex items-center justify-center">
            <Building className="h-6 w-6 text-white" />
          </div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Hotel Login
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Access your hotel dashboard
          </p>
        </div>
        
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Email address"
                  value={credentials.email}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="sr-only">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  required
                  className="appearance-none rounded-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-b-md focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Password"
                  value={credentials.password}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </div>

          <div className="text-center space-y-2">
            <p className="text-sm text-gray-600">
              Don't have an account?{' '}
              <a 
                href="/hotel/register" 
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                Register your hotel
              </a>
            </p>
            <p className="text-xs text-gray-500">
              Note: Your hotel must be approved by admin before accessing the dashboard
            </p>
          </div>
        </form>

        {/* Status Information */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <h4 className="font-semibold text-blue-900 mb-2">Account Status</h4>
          <div className="text-sm text-blue-800 space-y-1">
            <p><span className="font-medium">Pending:</span> Registration submitted, waiting for approval</p>
            <p><span className="font-medium">Approved:</span> Full access to dashboard</p>
            <p><span className="font-medium">Rejected:</span> Registration was not approved</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default HotelLogin
