import React from 'react'

const PageLoader = ({ label = 'Loading...' }) => (
  <div className="min-h-screen bg-paper flex items-center justify-center" role="status">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-2 border-gray-300 border-t-brand-600 mx-auto" />
      <p className="mt-4 text-gray-600">{label}</p>
    </div>
  </div>
)

export default PageLoader
