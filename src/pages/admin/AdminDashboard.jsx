import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { hotelService } from '../../firebase/services'
import { 
  Building, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Power,
  Eye,
  Search,
  Filter,
  LogOut
} from 'lucide-react'

const AdminDashboard = () => {
  const [hotels, setHotels] = useState([])
  const [filteredHotels, setFilteredHotels] = useState([])
  const [selectedHotel, setSelectedHotel] = useState(null)
  const [filter, setFilter] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const navigate = useNavigate()
  const { setUserRole } = useAuth()
  const { addToast } = useToast()

  useEffect(() => {
    fetchHotels()
  }, [])

  useEffect(() => {
    filterAndSearchHotels()
  }, [hotels, filter, searchTerm])

  const fetchHotels = async () => {
    try {
      const hotelsData = await hotelService.getAllHotels()
      setHotels(hotelsData)
    } catch (error) {
      addToast('Failed to fetch hotels', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filterAndSearchHotels = () => {
    let filtered = hotels

    // Apply status filter
    if (filter !== 'all') {
      filtered = filtered.filter(hotel => hotel.approvalStatus === filter)
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(hotel => 
        hotel.hotelName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.ownerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        hotel.email.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    setFilteredHotels(filtered)
  }

  const handleApprove = async (hotelId) => {
    try {
      const qrCodeId = `hotel_${hotelId}_${Date.now()}`
      await hotelService.updateHotel(hotelId, {
        approvalStatus: 'approved',
        qrCodeId,
        approvedAt: new Date()
      })
      addToast('Hotel approved successfully', 'success')
      fetchHotels()
    } catch (error) {
      addToast('Failed to approve hotel', 'error')
    }
  }

  const handleReject = async (hotelId) => {
    try {
      await hotelService.updateHotel(hotelId, {
        approvalStatus: 'rejected'
      })
      addToast('Hotel rejected', 'success')
      fetchHotels()
    } catch (error) {
      addToast('Failed to reject hotel', 'error')
    }
  }

  const handleDeactivate = async (hotelId) => {
    try {
      await hotelService.updateHotel(hotelId, {
        isActive: false
      })
      addToast('Hotel deactivated', 'success')
      fetchHotels()
    } catch (error) {
      addToast('Failed to deactivate hotel', 'error')
    }
  }

  const handleLogout = () => {
    setUserRole(null)
    navigate('/admin/login')
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      case 'rejected':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStats = () => {
    const total = hotels.length
    const pending = hotels.filter(h => h.approvalStatus === 'pending').length
    const active = hotels.filter(h => h.approvalStatus === 'approved' && h.isActive).length
    
    return { total, pending, active }
  }

  const stats = getStats()

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
            <button
              onClick={handleLogout}
              className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
            >
              <LogOut className="h-5 w-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-full p-3 mr-4">
                <Building className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Hotels</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <div className="bg-yellow-100 rounded-full p-3 mr-4">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">{stats.pending}</p>
              </div>
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-full p-3 mr-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Hotels</p>
                <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="card mb-6">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search hotels..."
                  className="input-field pl-10"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-500" />
              <select
                className="input-field"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </div>

        {/* Hotels Table */}
        <div className="card">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Hotel
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Owner
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredHotels.map((hotel) => (
                  <tr key={hotel.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="h-10 w-10 flex-shrink-0">
                          <img
                            className="h-10 w-10 rounded-full object-cover"
                            src={hotel.profilePhotoUrl || '/placeholder-hotel.jpg'}
                            alt=""
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {hotel.hotelName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {hotel.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{hotel.ownerName}</div>
                      <div className="text-sm text-gray-500">{hotel.phone}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusColor(hotel.approvalStatus)}`}>
                        {hotel.approvalStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      <button
                        onClick={() => {
                          setSelectedHotel(hotel)
                          setShowModal(true)
                        }}
                        className="text-blue-600 hover:text-blue-900"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      {hotel.approvalStatus === 'pending' && (
                        <>
                          <button
                            onClick={() => handleApprove(hotel.id)}
                            className="text-green-600 hover:text-green-900"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleReject(hotel.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            <XCircle className="h-4 w-4" />
                          </button>
                        </>
                      )}
                      {hotel.approvalStatus === 'approved' && hotel.isActive && (
                        <button
                          onClick={() => handleDeactivate(hotel.id)}
                          className="text-orange-600 hover:text-orange-900"
                        >
                          <Power className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Hotel Detail Modal */}
      {showModal && selectedHotel && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">Hotel Details</h2>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-6">
                {/* Hotel Info */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Hotel Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-gray-600">Hotel Name</p>
                      <p className="font-medium">{selectedHotel.hotelName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Owner Name</p>
                      <p className="font-medium">{selectedHotel.ownerName}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Email</p>
                      <p className="font-medium">{selectedHotel.email}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Phone</p>
                      <p className="font-medium">{selectedHotel.phone}</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Address</p>
                    <p className="font-medium">{selectedHotel.address}</p>
                  </div>
                  <div className="mt-4">
                    <p className="text-sm text-gray-600">Description</p>
                    <p className="font-medium">{selectedHotel.description}</p>
                  </div>
                </div>

                {/* Hotel Photos */}
                {selectedHotel.hotelPhotos && selectedHotel.hotelPhotos.length > 0 && (
                  <div>
                    <h3 className="text-lg font-semibold mb-3">Hotel Photos</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {selectedHotel.hotelPhotos.map((photo, index) => (
                        <img
                          key={index}
                          src={photo}
                          alt={`Hotel photo ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg"
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="flex space-x-4 pt-4 border-t">
                  {selectedHotel.approvalStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => {
                          handleApprove(selectedHotel.id)
                          setShowModal(false)
                        }}
                        className="btn-primary"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => {
                          handleReject(selectedHotel.id)
                          setShowModal(false)
                        }}
                        className="btn-danger"
                      >
                        Reject
                      </button>
                    </>
                  )}
                  <button
                    onClick={() => setShowModal(false)}
                    className="btn-secondary"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard
