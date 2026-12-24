import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from '../firebase/config'
import { adminService, hotelService } from '../firebase/services'

const AuthContext = createContext(null)

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

/** Resolve the role of a signed-in user: admin doc > hotel doc > none. */
const resolveRole = async (user) => {
  if (await adminService.isAdmin(user.uid)) return { role: 'admin', hotel: null }
  const hotel = await hotelService.getHotel(user.uid)
  return { role: hotel ? 'hotel' : null, hotel }
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [userRole, setUserRole] = useState(null)
  const [hotel, setHotel] = useState(null)
  const [loading, setLoading] = useState(true)

  // Only the latest resolution may write state (auth listener vs. explicit refresh).
  const latestCall = useRef(0)

  /** @returns {Promise<'admin' | 'hotel' | null>} */
  const applyUser = useCallback(async (user) => {
    latestCall.current += 1
    const call = latestCall.current
    let resolved = { role: null, hotel: null }
    if (user) {
      try {
        resolved = await resolveRole(user)
      } catch {
        resolved = { role: null, hotel: null }
      }
    }
    if (call === latestCall.current) {
      setCurrentUser(user)
      setUserRole(resolved.role)
      setHotel(resolved.hotel)
    }
    return resolved.role
  }, [])

  useEffect(() => {
    return onAuthStateChanged(auth, async (user) => {
      await applyUser(user)
      setLoading(false)
    })
  }, [applyUser])

  const refreshProfile = useCallback(() => applyUser(auth.currentUser), [applyUser])
  const logout = useCallback(() => signOut(auth), [])

  const value = useMemo(
    () => ({ currentUser, userRole, hotel, setHotel, loading, refreshProfile, logout }),
    [currentUser, userRole, hotel, loading, refreshProfile, logout]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
