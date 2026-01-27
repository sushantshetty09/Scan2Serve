import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../../firebase/config'
import { hotelService, menuService } from '../../firebase/services'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import QRCode from 'react-qr-code'
import { 
  Building, 
  Settings, 
  Utensils, 
  QrCode, 
  LogOut,
  Plus,
  Edit,
  Trash2,
  Upload,
  X,
  Check,
  Eye,
  Download
} from 'lucide-react'

const HotelDashboard = () => {
  const [hotel, setHotel] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [activeTab, setActiveTab] = useState('profile')
  const [loading, setLoading] = useState(true)
  const [showAddMenuItem, setShowAddMenuItem] = useState(false)
  const [editingMenuItem, setEditingMenuItem] = useState(null)
  const [showQRCode, setShowQRCode] = useState(false)
  const navigate = useNavigate()
  const { setUserRole } = useAuth()
  const { addToast } = useToast()

  // Form states
  const [profileForm, setProfileForm] = useState({})
  const [menuItemForm, setMenuItemForm] = useState({
    itemName: '',
    description: '',
    price: '',
    category: '',
    isAvailable: true,
    itemPhoto: null,
    itemPhotoUrl: ''
  })

  useEffect(() => {
    fetchHotelData()
  }, [])

  const fetchHotelData = async () => {
    try {
      const user = auth.currentUser
      if (!user) return

      const hotelData = await hotelService.getHotel(user.uid)
      if (!hotelData) {
        addToast('Hotel not found', 'error')
        return
      }

      setHotel(hotelData)
      setProfileForm({
        hotelName: hotelData.hotelName,
        ownerName: hotelData.ownerName,
        phone: hotelData.phone,
        address: hotelData.address,
        description: hotelData.description
      })

      const menuData = await menuService.getMenuItems(user.uid)
      setMenuItems(menuData)
    } catch (error) {
      addToast('Failed to fetch hotel data', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleProfileUpdate = async (e) => {
    e.preventDefault()
    try {
      const user = auth.currentUser
      await hotelService.updateHotel(user.uid, profileForm)
      addToast('Profile updated successfully', 'success')
      fetchHotelData()
    } catch (error) {
      addToast('Failed to update profile', 'error')
    }
  }

  const handlePhotoUpload = async (e, photoType) => {
    const file = e.target.files[0]
    if (!file) return

    try {
      const user = auth.currentUser
      const photoUrl = await hotelService.uploadHotelPhoto(user.uid, file, photoType)
      
      if (photoType === 'profile') {
        await hotelService.updateHotel(user.uid, { profilePhotoUrl: photoUrl })
      } else {
        // Gallery photo
        const currentPhotos = hotel.hotelPhotos || []
        if (currentPhotos.length >= 6) {
          addToast('Maximum 6 photos allowed', 'error')
          return
        }
        await hotelService.updateHotel(user.uid, {
          hotelPhotos: [...currentPhotos, photoUrl]
        })
      }
      
      addToast('Photo uploaded successfully', 'success')
      fetchHotelData()
    } catch (error) {
      addToast('Failed to upload photo', 'error')
    }
  }

  const handleDeletePhoto = async (photoUrl) => {
    try {
      const user = auth.currentUser
      await hotelService.deleteHotelPhoto(photoUrl)
      const updatedPhotos = hotel.hotelPhotos.filter(photo => photo !== photoUrl)
      await hotelService.updateHotel(user.uid, { hotelPhotos: updatedPhotos })
      addToast('Photo deleted successfully', 'success')
      fetchHotelData()
    } catch (error) {
      addToast('Failed to delete photo', 'error')
    }
  }

  const handleAddMenuItem = async (e) => {
    e.preventDefault()
    try {
      const user = auth.currentUser
      if (!user) return

      let itemPhotoUrl = menuItemForm.itemPhotoUrl

      // Upload photo if a new one is selected
      if (menuItemForm.itemPhoto) {
        itemPhotoUrl = await menuService.uploadMenuItemPhoto(user.uid, editingMenuItem?.id || 'new', menuItemForm.itemPhoto)
      }

      const menuItemData = {
        ...menuItemForm,
        price: parseFloat(menuItemForm.price),
        itemPhotoUrl
      }

      if (editingMenuItem) {
        await menuService.updateMenuItem(editingMenuItem.id, menuItemData)
        addToast('Menu item updated successfully', 'success')
      } else {
        await menuService.addMenuItem(user.uid, menuItemData)
        addToast('Menu item added successfully', 'success')
      }

      setShowAddMenuItem(false)
      setEditingMenuItem(null)
      setMenuItemForm({
        itemName: '',
        description: '',
        price: '',
        category: '',
        isAvailable: true,
        itemPhoto: null,
        itemPhotoUrl: ''
      })
      fetchHotelData()
    } catch (error) {
      addToast('Failed to save menu item', 'error')
    }
  }

  const handleDeleteMenuItem = async (itemId) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return
    
    try {
      await menuService.deleteMenuItem(itemId)
      addToast('Menu item deleted successfully', 'success')
      fetchHotelData()
    } catch (error) {
      addToast('Failed to delete menu item', 'error')
    }
  }

  const handleEditMenuItem = (item) => {
    setEditingMenuItem(item)
    setMenuItemForm({
      itemName: item.itemName,
      description: item.description,
      price: item.price,
      category: item.category,
      isAvailable: item.isAvailable,
      itemPhoto: null,
      itemPhotoUrl: item.itemPhotoUrl || ''
    })
    setShowAddMenuItem(true)
  }

  const handleFrameStyleChange = async (frameStyle) => {
    try {
      const user = auth.currentUser
      await hotelService.updateHotel(user.uid, { frameStyle })
      addToast('Frame style updated', 'success')
      fetchHotelData()
    } catch (error) {
      addToast('Failed to update frame style', 'error')
    }
  }

  const handleLogout = () => {
    auth.signOut()
    setUserRole(null)
    navigate('/hotel/login')
  }

  const downloadQRCode = () => {
    const svg = document.getElementById('qr-code')
    const svgData = new XMLSerializer().serializeToString(svg)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const img = new Image()
    
    img.onload = () => {
      canvas.width = img.width
      canvas.height = img.height
      ctx.drawImage(img, 0, 0)
      const pngFile = canvas.toDataURL('image/png')
      
      const downloadLink = document.createElement('a')
      downloadLink.download = `${hotel.hotelName}-QR-Code.png`
      downloadLink.href = pngFile
      downloadLink.click()
    }
    
    img.src = 'data:image/svg+xml;base64,' + btoa(svgData)
  }

  // Get the correct URL for QR code
  const getQrCodeUrl = () => {
    if (typeof window !== 'undefined') {
      return `${window.location.protocol}//${window.location.host}/menu/${hotel.qrCodeId}`
    }
    return `/menu/${hotel.qrCodeId}`
  }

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

  if (!hotel) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Hotel not found</p>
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
            <div className="flex items-center space-x-4">
              <Building className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{hotel.hotelName}</h1>
                <p className="text-sm text-gray-600">Hotel Dashboard</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowQRCode(true)}
                className="flex items-center space-x-2 btn-secondary"
              >
                <QrCode className="h-4 w-4" />
                <span>QR Code</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-gray-600 hover:text-gray-900"
              >
                <LogOut className="h-5 w-5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'profile'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Settings className="inline h-4 w-4 mr-2" />
              Profile
            </button>
            <button
              onClick={() => setActiveTab('menu')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'menu'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Utensils className="inline h-4 w-4 mr-2" />
              Menu
            </button>
            <button
              onClick={() => setActiveTab('frames')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'frames'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Eye className="inline h-4 w-4 mr-2" />
              Frame Style
            </button>
          </nav>
        </div>

        {/* Profile Tab */}
        {activeTab === 'profile' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <div className="card">
                <h2 className="text-xl font-semibold mb-6">Hotel Information</h2>
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Hotel Name
                      </label>
                      <input
                        type="text"
                        className="input-field"
                        value={profileForm.hotelName}
                        onChange={(e) => setProfileForm({...profileForm, hotelName: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Owner Name
                      </label>
                      <input
                        type="text"
                        className="input-field"
                        value={profileForm.ownerName}
                        onChange={(e) => setProfileForm({...profileForm, ownerName: e.target.value})}
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone
                    </label>
                    <input
                      type="tel"
                      className="input-field"
                      value={profileForm.phone}
                      onChange={(e) => setProfileForm({...profileForm, phone: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <textarea
                      className="input-field"
                      rows="2"
                      value={profileForm.address}
                      onChange={(e) => setProfileForm({...profileForm, address: e.target.value})}
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      className="input-field"
                      rows="3"
                      value={profileForm.description}
                      onChange={(e) => setProfileForm({...profileForm, description: e.target.value})}
                    />
                  </div>
                  
                  <button type="submit" className="btn-primary">
                    Update Profile
                  </button>
                </form>
              </div>
            </div>

            <div>
              <div className="card">
                <h3 className="text-lg font-semibold mb-4">Photos</h3>
                
                {/* Profile Photo */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Photo
                  </label>
                  <div className="flex items-center space-x-4">
                    <img
                      src={hotel.profilePhotoUrl || '/placeholder-hotel.jpg'}
                      alt="Profile"
                      className="h-20 w-20 rounded-full object-cover"
                    />
                    <label className="btn-secondary cursor-pointer">
                      <Upload className="inline h-4 w-4 mr-2" />
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(e, 'profile')}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                {/* Gallery Photos */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="block text-sm font-medium text-gray-700">
                      Gallery Photos ({hotel.hotelPhotos?.length || 0}/6)
                    </label>
                    {(hotel.hotelPhotos?.length || 0) < 6 && (
                      <label className="btn-secondary cursor-pointer text-sm">
                        <Upload className="inline h-3 w-3 mr-1" />
                        Add
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handlePhotoUpload(e, 'gallery')}
                          className="hidden"
                        />
                      </label>
                    )}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {hotel.hotelPhotos?.map((photo, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={photo}
                          alt={`Gallery ${index + 1}`}
                          className="w-full h-20 object-cover rounded"
                        />
                        <button
                          onClick={() => handleDeletePhoto(photo)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Menu Tab */}
        {activeTab === 'menu' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Menu Management</h2>
              <button
                onClick={() => setShowAddMenuItem(true)}
                className="btn-primary"
              >
                <Plus className="inline h-4 w-4 mr-2" />
                Add Menu Item
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {menuItems.map((item) => (
                <div key={item.id} className="card">
                  {item.itemPhotoUrl && (
                    <img
                      src={item.itemPhotoUrl}
                      alt={item.itemName}
                      className="w-full h-32 object-cover rounded-t-lg mb-4"
                    />
                  )}
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-semibold text-lg">{item.itemName}</h3>
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      item.isAvailable 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {item.isAvailable ? 'Available' : 'Not Available'}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{item.description}</p>
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-lg">${item.price}</span>
                    <span className="text-sm text-gray-500">{item.category}</span>
                  </div>
                  <div className="flex space-x-2 mt-4">
                    <button
                      onClick={() => handleEditMenuItem(item)}
                      className="flex-1 btn-secondary text-sm"
                    >
                      <Edit className="inline h-3 w-3 mr-1" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteMenuItem(item.id)}
                      className="flex-1 btn-danger text-sm"
                    >
                      <Trash2 className="inline h-3 w-3 mr-1" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {menuItems.length === 0 && (
              <div className="text-center py-12">
                <Utensils className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No menu items yet</p>
                <button
                  onClick={() => setShowAddMenuItem(true)}
                  className="btn-primary mt-4"
                >
                  Add Your First Menu Item
                </button>
              </div>
            )}
          </div>
        )}

        {/* Frame Style Tab */}
        {activeTab === 'frames' && (
          <div>
            <h2 className="text-xl font-semibold mb-6">Choose Menu Frame Style</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Royal Palace Frame */}
              <div 
                className={`card cursor-pointer border-2 ${
                  hotel.frameStyle === 'royal' ? 'border-blue-500' : 'border-transparent'
                }`}
                onClick={() => handleFrameStyleChange('royal')}
              >
                <div className="bg-gradient-to-br from-amber-900 to-amber-700 p-4 rounded-lg mb-4 border-4 border-yellow-600">
                  <div className="bg-white/10 p-4 rounded border-2 border-yellow-500">
                    <h3 className="text-2xl font-serif text-yellow-100 text-center mb-2">
                      Royal Palace
                    </h3>
                    <p className="text-yellow-200 text-center text-sm">
                      Elegant dining experience
                    </p>
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Royal Palace</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Dark wood background with double gold ornamental border and elegant serif typography
                </p>
                {hotel.frameStyle === 'royal' && (
                  <div className="flex items-center text-green-600">
                    <Check className="h-4 w-4 mr-2" />
                    <span className="text-sm">Selected</span>
                  </div>
                )}
              </div>

              {/* Modern Luxe Frame */}
              <div 
                className={`card cursor-pointer border-2 ${
                  hotel.frameStyle === 'modern' ? 'border-blue-500' : 'border-transparent'
                }`}
                onClick={() => handleFrameStyleChange('modern')}
              >
                <div className="bg-gradient-to-br from-blue-900 to-indigo-800 p-4 rounded-lg mb-4">
                  <div className="bg-white/10 p-4 rounded">
                    <div className="border-l-4 border-cyan-400 pl-2 mb-2"></div>
                    <h3 className="text-2xl font-sans text-cyan-100 text-center mb-2">
                      Modern Luxe
                    </h3>
                    <div className="border-r-4 border-cyan-400 pr-2 mb-2"></div>
                    <p className="text-cyan-200 text-center text-sm">
                      Contemporary fine dining
                    </p>
                    <div className="border-b-4 border-cyan-400 mt-2"></div>
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Modern Luxe</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Navy gradient background with minimal neon geometric corners and modern sans-serif typography
                </p>
                {hotel.frameStyle === 'modern' && (
                  <div className="flex items-center text-green-600">
                    <Check className="h-4 w-4 mr-2" />
                    <span className="text-sm">Selected</span>
                  </div>
                )}
              </div>

              {/* Botanical Garden Frame */}
              <div 
                className={`card cursor-pointer border-2 ${
                  hotel.frameStyle === 'botanical' ? 'border-blue-500' : 'border-transparent'
                }`}
                onClick={() => handleFrameStyleChange('botanical')}
              >
                <div className="bg-gradient-to-br from-green-200 to-green-100 p-4 rounded-lg mb-4">
                  <div className="bg-white/30 p-4 rounded-lg border-2 border-green-300">
                    <h3 className="text-2xl font-serif text-green-800 text-center mb-2">
                      Botanical Garden
                    </h3>
                    <p className="text-green-700 text-center text-sm">
                      Fresh organic dining
                    </p>
                  </div>
                </div>
                <h3 className="font-semibold mb-2">Botanical Garden</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Soft mint watercolor background with floral corner decoration and organic elegant typography
                </p>
                {hotel.frameStyle === 'botanical' && (
                  <div className="flex items-center text-green-600">
                    <Check className="h-4 w-4 mr-2" />
                    <span className="text-sm">Selected</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Add/Edit Menu Item Modal */}
      {showAddMenuItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">
                  {editingMenuItem ? 'Edit Menu Item' : 'Add Menu Item'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddMenuItem(false)
                    setEditingMenuItem(null)
                    setMenuItemForm({
                      itemName: '',
                      description: '',
                      price: '',
                      category: '',
                      isAvailable: true,
                      itemPhoto: null,
                      itemPhotoUrl: ''
                    })
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <form onSubmit={handleAddMenuItem} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Item Name *
                  </label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={menuItemForm.itemName}
                    onChange={(e) => setMenuItemForm({...menuItemForm, itemName: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description
                  </label>
                  <textarea
                    className="input-field"
                    rows="2"
                    value={menuItemForm.description}
                    onChange={(e) => setMenuItemForm({...menuItemForm, description: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    className="input-field"
                    value={menuItemForm.price}
                    onChange={(e) => setMenuItemForm({...menuItemForm, price: e.target.value})}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    className="input-field"
                    value={menuItemForm.category}
                    onChange={(e) => setMenuItemForm({...menuItemForm, category: e.target.value})}
                  >
                    <option value="">Select category</option>
                    <option value="Appetizers">Appetizers</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Desserts">Desserts</option>
                    <option value="Beverages">Beverages</option>
                    <option value="Soups">Soups</option>
                    <option value="Salads">Salads</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Item Photo
                  </label>
                  <div className="flex items-center space-x-4">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setMenuItemForm({...menuItemForm, itemPhoto: e.target.files[0]})}
                      className="input-field"
                    />
                    {menuItemForm.itemPhotoUrl && (
                      <img
                        src={menuItemForm.itemPhotoUrl}
                        alt="Current"
                        className="h-12 w-12 object-cover rounded"
                      />
                    )}
                  </div>
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="isAvailable"
                    checked={menuItemForm.isAvailable}
                    onChange={(e) => setMenuItemForm({...menuItemForm, isAvailable: e.target.checked})}
                    className="mr-2"
                  />
                  <label htmlFor="isAvailable" className="text-sm font-medium text-gray-700">
                    Available
                  </label>
                </div>

                <div className="flex space-x-4 pt-4">
                  <button type="submit" className="flex-1 btn-primary">
                    {editingMenuItem ? 'Update' : 'Add'} Item
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddMenuItem(false)
                      setEditingMenuItem(null)
                      setMenuItemForm({
                        itemName: '',
                        description: '',
                        price: '',
                        category: '',
                        isAvailable: true,
                        itemPhoto: null,
                        itemPhotoUrl: ''
                      })
                    }}
                    className="flex-1 btn-secondary"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQRCode && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-md w-full">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold">Your QR Code</h2>
                <button
                  onClick={() => setShowQRCode(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="text-center">
                <div className="bg-white p-4 rounded-lg border-2 border-gray-200 inline-block mb-4">
                  <QRCode
                    id="qr-code"
                    value={getQrCodeUrl()}
                    size={200}
                    level="H"
                  />
                </div>
                
                <h3 className="text-lg font-semibold mb-2">{hotel.hotelName}</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Customers can scan this QR code to view your menu
                </p>
                
                <div className="bg-gray-50 p-3 rounded-lg mb-4">
                  <p className="text-xs text-gray-500 font-mono break-all">
                    {getQrCodeUrl()}
                  </p>
                </div>

                <button
                  onClick={downloadQRCode}
                  className="btn-primary w-full"
                >
                  <Download className="inline h-4 w-4 mr-2" />
                  Download QR Code
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HotelDashboard
