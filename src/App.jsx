import React, { lazy, Suspense } from 'react'
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom'
import { AuthProvider } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import ProtectedRoute from './components/ProtectedRoute'
import ErrorBoundary from './components/ErrorBoundary'
import PageLoader from './components/PageLoader'

const LandingPage = lazy(() => import('./pages/LandingPage'))
const CustomerMenu = lazy(() => import('./pages/customer/CustomerMenu'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin'))
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'))
const HotelRegister = lazy(() => import('./pages/hotel/HotelRegister'))
const HotelLogin = lazy(() => import('./pages/hotel/HotelLogin'))
const HotelDashboard = lazy(() => import('./pages/hotel/HotelDashboard'))
const QrPosters = lazy(() => import('./pages/hotel/QrPosters'))

const NotFound = () => (
  <div className="grain flex min-h-screen items-center justify-center bg-paper p-6">
    <div className="text-center">
      <p className="eyebrow mb-3">Error 404</p>
      <h1 className="mb-3 font-display text-5xl font-bold sm:text-6xl">Off the menu.</h1>
      <p className="mb-8 text-gray-600">This page does not exist.</p>
      <Link to="/" className="btn-primary">Go home</Link>
    </div>
  </div>
)

/** Re-keys on path so each page plays its entrance animation. */
const PageTransition = ({ children }) => {
  const { pathname } = useLocation()
  return <div key={pathname} className="animate-page">{children}</div>
}

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <Router>
            <div className="min-h-screen bg-paper">
              <Suspense fallback={<PageLoader />}>
                <PageTransition>
                <Routes>
                  <Route path="/" element={<LandingPage />} />
                  <Route path="/menu/:hotelQrId" element={<CustomerMenu />} />

                  <Route path="/admin/login" element={<AdminLogin />} />
                  <Route
                    path="/admin/dashboard"
                    element={
                      <ProtectedRoute role="admin">
                        <AdminDashboard />
                      </ProtectedRoute>
                    }
                  />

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
                  <Route
                    path="/hotel/qr-posters"
                    element={
                      <ProtectedRoute role="hotel">
                        <QrPosters />
                      </ProtectedRoute>
                    }
                  />

                  <Route path="*" element={<NotFound />} />
                </Routes>
                </PageTransition>
              </Suspense>
            </div>
          </Router>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  )
}

export default App
