import React, { createContext, useContext, useState, useEffect } from 'react'
import { auth } from '../firebase/config'
import { hotelService, adminService } from '../firebase/services'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      setCurrentUser(user)
      
      if (user) {
        // For admin, check if email matches hardcoded admin
        if (user.email === 'sushant@admin.com') {
          setUserRole('admin')
        } else {
          // Check if user is hotel
          const hotel = await hotelService.getHotel(user.uid)
          if (hotel) {
            setUserRole('hotel')
          }
        }
      } else {
        setUserRole(null)
      }
      
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const value = {
    currentUser,
    userRole,
    loading,
    setCurrentUser,
    setUserRole
  }

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  )
}
