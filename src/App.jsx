import React from 'react'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'

// Admin Components
import AdminLogin from './pages/admin/AdminLogin'
import AdminDashboard from './pages/admin/AdminDashboard'

// Hotel Components
import HotelRegister from './pages/hotel/HotelRegister'
import HotelLogin from './pages/hotel/HotelLogin'
import HotelDashboard from './pages/hotel/HotelDashboard'

// Customer Components
import CustomerMenu from './pages/customer/CustomerMenu'

// Landing Page
import LandingPage from './pages/LandingPage'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <div className="min-h-screen bg-gray-50">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/menu/:hotelQrId" element={<CustomerMenu />} />
              
              {/* Admin Routes */}
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route 
                path="/admin/dashboard" 
                element={
                  <ProtectedRoute role="admin">
                    <AdminDashboard />
                  </ProtectedRoute>
                } 
              />
              
              {/* Hotel Routes */}
              <Route path="/hotel/register" element={<HotelRegister />} />
              <Route path="/hotel/login" element={<HotelLogin />} />
              <Route 
                path="/hotel/dashboard" 
                element={
                  <ProtectedRoute role="hotel">
                    <HotelDashboard />
                  </ProtectedRoute>
                } 
              />
            </Routes>
          </div>
        </Router>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
