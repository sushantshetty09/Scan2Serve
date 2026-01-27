import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { hotelService, menuService } from '../../firebase/services'
import { useToast } from '../../contexts/ToastContext'
import { 
  Building, 
  MapPin, 
  Phone, 
  Search, 
  Clock,
  ChevronLeft,
  ChevronRight,
  Info,
  Utensils
} from 'lucide-react'

const CustomerMenu = () => {
  const { hotelQrId } = useParams()
  const [hotel, setHotel] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [activeTab, setActiveTab] = useState('info')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const { addToast } = useToast()

  useEffect(() => {
    fetchHotelData()
  }, [hotelQrId])

  const fetchHotelData = async () => {
    try {
      const hotelData = await hotelService.getHotelByQrId(hotelQrId)
      if (!hotelData) {
        addToast('Hotel not found', 'error')
        return
      }

      if (!hotelData.isActive) {
        addToast('This hotel is currently inactive', 'error')
        return
      }

      setHotel(hotelData)
      
      const menuData = await menuService.getMenuItems(hotelData.userId)
      setMenuItems(menuData.filter(item => item.isAvailable))
    } catch (error) {
      addToast('Failed to load menu', 'error')
    } finally {
      setLoading(false)
    }
  }

  const filteredMenuItems = menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory
    const matchesSearch = item.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          item.description.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const categories = ['all', ...new Set(menuItems.map(item => item.category))]

  const nextPhoto = () => {
    if (hotel?.hotelPhotos?.length) {
      setCurrentPhotoIndex((prev) => (prev + 1) % hotel.hotelPhotos.length)
    }
  }

  const prevPhoto = () => {
    if (hotel?.hotelPhotos?.length) {
      setCurrentPhotoIndex((prev) => (prev - 1 + hotel.hotelPhotos.length) % hotel.hotelPhotos.length)
    }
  }

  const renderFrame = (children, frameStyle) => {
    switch (frameStyle) {
      case 'royal':
        return (
          <div className="bg-gradient-to-br from-amber-900 to-amber-700 p-8 rounded-lg border-4 border-yellow-600 shadow-2xl">
            <div className="bg-white/10 p-6 rounded border-4 border-yellow-500">
              {children}
            </div>
          </div>
        )
      case 'modern':
        return (
          <div className="bg-gradient-to-br from-blue-900 to-indigo-800 p-8 rounded-lg shadow-2xl">
            <div className="bg-white/10 p-6 rounded">
              <div className="border-l-4 border-cyan-400 mb-4"></div>
              {children}
              <div className="border-r-4 border-cyan-400 mt-4"></div>
            </div>
          </div>
        )
      case 'botanical':
        return (
          <div className="bg-gradient-to-br from-green-200 to-green-100 p-8 rounded-lg shadow-2xl">
            <div className="bg-white/30 p-6 rounded-lg border-4 border-green-300">
              {children}
            </div>
          </div>
        )
      default:
        return <div className="bg-white p-6 rounded-lg shadow-lg">{children}</div>
    }
  }

  const getFrameTypography = (frameStyle) => {
    switch (frameStyle) {
      case 'royal':
        return 'font-serif text-yellow-100'
      case 'modern':
        return 'font-sans text-cyan-100'
      case 'botanical':
        return 'font-serif text-green-800'
      default:
        return 'font-sans text-gray-900'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading menu...</p>
        </div>
      </div>
    )
  }

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Hotel Not Found</h2>
          <p className="text-gray-600">The QR code you scanned is invalid or the hotel is not available.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center py-3 sm:py-4">
            <Building className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 mr-2 sm:mr-3" />
            <div className="flex-1">
              <h1 className="text-lg sm:text-xl font-bold text-gray-900">{hotel.hotelName}</h1>
              <p className="text-xs sm:text-sm text-gray-600">Digital Menu</p>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm border mb-4 sm:mb-6">
          <div className="flex">
            <button
              onClick={() => setActiveTab('info')}
              className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 text-center font-medium transition-colors text-xs sm:text-sm ${
                activeTab === 'info'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Info className="inline h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Hotel Info</span>
              <span className="sm:hidden">Info</span>
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`flex-1 py-2 sm:py-3 px-2 sm:px-4 text-center font-medium transition-colors text-xs sm:text-sm ${
                activeTab === 'menu'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Utensils className="inline h-3 w-3 sm:h-4 sm:w-4 mr-1 sm:mr-2" />
              <span className="hidden sm:inline">Menu</span>
              <span className="sm:hidden">Menu</span>
            </button>
          </div>
        </div>

        {/* Hotel Info Tab */}
        {activeTab === 'info' && (
          <div className="space-y-6">
            {/* Profile Photo */}
            {hotel.profilePhotoUrl && (
              <div className="flex justify-center">
                <img
                  src={hotel.profilePhotoUrl}
                  alt={hotel.hotelName}
                  className="h-32 w-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
              </div>
            )}

            {/* Hotel Description */}
            <div className="card">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About {hotel.hotelName}</h2>
              <p className="text-gray-700 leading-relaxed">{hotel.description}</p>
            </div>

            {/* Contact Information */}
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Contact Information</h3>
              <div className="space-y-3">
                <div className="flex items-center text-gray-700">
                  <MapPin className="h-5 w-5 mr-3 text-gray-500" />
                  <span>{hotel.address}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Phone className="h-5 w-5 mr-3 text-gray-500" />
                  <span>{hotel.phone}</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <Clock className="h-5 w-5 mr-3 text-gray-500" />
                  <span>Open Now</span>
                </div>
              </div>
            </div>

            {/* Gallery */}
            {hotel.hotelPhotos && hotel.hotelPhotos.length > 0 && (
              <div className="card">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Gallery</h3>
                <div className="relative">
                  <div className="aspect-video bg-gray-200 rounded-lg overflow-hidden">
                    <img
                      src={hotel.hotelPhotos[currentPhotoIndex]}
                      alt={`Gallery photo ${currentPhotoIndex + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {hotel.hotelPhotos.length > 1 && (
                    <>
                      <button
                        onClick={prevPhoto}
                        className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70"
                      >
                        <ChevronLeft className="h-5 w-5" />
                      </button>
                      <button
                        onClick={nextPhoto}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-black/50 text-white rounded-full p-2 hover:bg-black/70"
                      >
                        <ChevronRight className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  
                  <div className="flex justify-center mt-4 space-x-2">
                    {hotel.hotelPhotos.map((_, index) => (
                      <button
                        key={index}
                        onClick={() => setCurrentPhotoIndex(index)}
                        className={`w-2 h-2 rounded-full ${
                          index === currentPhotoIndex ? 'bg-blue-600' : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <div className="space-y-6">
            {/* Search and Filter */}
            <div className="card">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search menu items..."
                      className="input-field pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                </div>
                <select
                  className="input-field sm:w-48"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category === 'all' ? 'All Categories' : category}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Menu Items in Selected Frame */}
            {renderFrame(
              <div>
                <h2 className={`text-3xl font-bold text-center mb-8 ${getFrameTypography(hotel.frameStyle)}`}>
                  Our Menu
                </h2>
                
                {filteredMenuItems.length === 0 ? (
                  <div className="text-center py-8">
                    <Utensils className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className={`${getFrameTypography(hotel.frameStyle)} opacity-70`}>
                      No menu items found
                    </p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {Object.entries(
                      filteredMenuItems.reduce((acc, item) => {
                        if (!acc[item.category]) acc[item.category] = []
                        acc[item.category].push(item)
                        return acc
                      }, {})
                    ).map(([category, items]) => (
                      <div key={category} className="mb-8">
                        <h3 className={`text-2xl font-semibold mb-4 ${getFrameTypography(hotel.frameStyle)}`}>
                          {category}
                        </h3>
                        <div className="grid gap-4">
                          {items.map((item) => (
                            <div 
                              key={item.id} 
                              className={`border rounded-lg p-4 ${
                                hotel.frameStyle === 'royal' ? 'border-yellow-600 bg-white/10' :
                                hotel.frameStyle === 'modern' ? 'border-cyan-400 bg-white/10' :
                                'border-green-300 bg-white/50'
                              }`}
                            >
                              <div className="flex justify-between items-start">
                                <div className="flex-1">
                                  <h4 className={`text-lg font-semibold ${getFrameTypography(hotel.frameStyle)}`}>
                                    {item.itemName}
                                  </h4>
                                  {item.description && (
                                    <p className={`text-sm mt-1 ${getFrameTypography(hotel.frameStyle)} opacity-80`}>
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                                <div className={`text-lg font-bold ml-4 ${getFrameTypography(hotel.frameStyle)}`}>
                                  ${item.price}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>,
              hotel.frameStyle
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default CustomerMenu
