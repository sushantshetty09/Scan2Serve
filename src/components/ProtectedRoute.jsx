import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const ProtectedRoute = ({ children, role }) => {
  const { currentUser, userRole } = useAuth()

  if (!currentUser) {
    return <Navigate to={`/${role}/login`} replace />
  }

  if (userRole !== role) {
    return <Navigate to="/" replace />
  }

  return children
}

export default ProtectedRoute
