import React from 'react'
import { Link } from 'react-router-dom'
import { QrCode, Building, Users, Shield } from 'lucide-react'

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-2">
              <QrCode className="h-8 w-8 text-blue-600" />
              <h1 className="text-2xl font-bold text-gray-900">Scan2Serves</h1>
            </div>
            <div className="flex space-x-4">
              <Link 
                to="/admin/login" 
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Admin
              </Link>
              <Link 
                to="/hotel/login" 
                className="text-gray-600 hover:text-gray-900 font-medium"
              >
                Hotel Login
              </Link>
              <Link 
                to="/hotel/register" 
                className="btn-primary"
              >
                Register Hotel
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Digital Menu Platform for
            <span className="text-blue-600"> Modern Hotels</span>
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Transform your restaurant experience with QR-based digital menus. 
            Free platform for all hotels with instant setup and beautiful menu displays.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link 
              to="/hotel/register" 
              className="btn-primary text-lg px-8 py-4"
            >
              Get Started Free
            </Link>
            <Link 
              to="/admin/login" 
              className="btn-secondary text-lg px-8 py-4"
            >
              Admin Access
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
            Why Choose Scan2Serves?
          </h3>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <QrCode className="h-8 w-8 text-blue-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">QR-Based Access</h4>
              <p className="text-gray-600">
                Customers scan QR codes to instantly view your digital menu on their phones
              </p>
            </div>
            <div className="text-center">
              <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Building className="h-8 w-8 text-green-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Multi-Hotel Platform</h4>
              <p className="text-gray-600">
                Manage multiple hotels from one platform with individual dashboards
              </p>
            </div>
            <div className="text-center">
              <div className="bg-purple-100 rounded-full p-4 w-16 h-16 mx-auto mb-4 flex items-center justify-center">
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <h4 className="text-xl font-semibold mb-2">Admin Controlled</h4>
              <p className="text-gray-600">
                Secure platform with admin approval system for quality assurance
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h3>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                1
              </div>
              <h4 className="font-semibold mb-2">Register Hotel</h4>
              <p className="text-gray-600 text-sm">
                Sign up and submit your hotel details for approval
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                2
              </div>
              <h4 className="font-semibold mb-2">Admin Approval</h4>
              <p className="text-gray-600 text-sm">
                Get approved by our admin team to ensure quality
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                3
              </div>
              <h4 className="font-semibold mb-2">Setup Menu</h4>
              <p className="text-gray-600 text-sm">
                Upload your menu items and choose a beautiful frame style
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4 text-xl font-bold">
                4
              </div>
              <h4 className="font-semibold mb-2">Generate QR</h4>
              <p className="text-gray-600 text-sm">
                Get your unique QR code and start serving customers
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <QrCode className="h-6 w-6" />
            <span className="text-xl font-bold">Scan2Serves</span>
          </div>
          <p className="text-gray-400">
            © 2024 Scan2Serves. Digital menu platform for modern hospitality.
          </p>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
