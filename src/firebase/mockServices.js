import { mockHotels as initialHotels, mockMenuItems, mockAdmin } from './mockData.js'

// Get hotels from localStorage or use initial mock data
const getStoredHotels = () => {
  const stored = localStorage.getItem('mockHotels')
  return stored ? JSON.parse(stored) : initialHotels
}

// Save hotels to localStorage
const saveHotels = (hotels) => {
  localStorage.setItem('mockHotels', JSON.stringify(hotels))
}

// Convert file to base64 for storage
const fileToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result)
    reader.onerror = error => reject(error)
  })
}

// Mock Hotel Services
export const hotelService = {
  async createHotel(hotelData) {
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000))
    const newHotel = {
      id: `hotel_${Date.now()}`,
      ...hotelData,
      approvalStatus: 'pending',
      isActive: true,
      createdAt: new Date(),
      hotelPhotos: hotelData.hotelPhotos || [],
      frameStyle: 'royal',
      qrCodeId: `hotel_${Date.now()}`
    }
    
    const hotels = getStoredHotels()
    hotels.push(newHotel)
    saveHotels(hotels)
    
    return newHotel.id
  },

  async getHotel(hotelId) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const hotels = getStoredHotels()
    return hotels.find(hotel => hotel.userId === hotelId) || null
  },

  async getHotelByQrId(qrId) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const hotels = getStoredHotels()
    return hotels.find(hotel => hotel.qrCodeId === qrId) || null
  },

  async getAllHotels() {
    await new Promise(resolve => setTimeout(resolve, 500))
    return getStoredHotels()
  },

  async updateHotel(hotelId, updateData) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const hotels = getStoredHotels()
    const hotelIndex = hotels.findIndex(h => h.userId === hotelId || h.id === hotelId)
    if (hotelIndex !== -1) {
      hotels[hotelIndex] = { ...hotels[hotelIndex], ...updateData }
      saveHotels(hotels)
    }
  },

  async uploadHotelPhoto(hotelId, file, photoType = 'gallery') {
    await new Promise(resolve => setTimeout(resolve, 1000))
    try {
      // Convert file to base64
      const base64Url = await fileToBase64(file)
      return base64Url
    } catch (error) {
      console.error('Error uploading photo:', error)
      // Fallback to placeholder
      return `https://picsum.photos/seed/${Date.now()}/400/300.jpg`
    }
  },

  async deleteHotelPhoto(photoUrl) {
    await new Promise(resolve => setTimeout(resolve, 500))
    // In a real app, this would delete from storage
    // For mock, we just resolve
  }
}

// Mock Menu Services
export const menuService = {
  async addMenuItem(hotelId, menuItemData) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const newItem = {
      id: `menu_${Date.now()}`,
      ...menuItemData,
      hotelId,
      createdAt: new Date()
    }
    mockMenuItems.push(newItem)
    return newItem.id
  },

  async getMenuItems(hotelId) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockMenuItems.filter(item => item.hotelId === hotelId)
  },

  async updateMenuItem(itemId, updateData) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const menuIndex = mockMenuItems.findIndex(item => item.id === itemId)
    if (menuIndex !== -1) {
      mockMenuItems[menuIndex] = { ...mockMenuItems[menuIndex], ...updateData }
    }
  },

  async deleteMenuItem(itemId) {
    await new Promise(resolve => setTimeout(resolve, 500))
    const menuIndex = mockMenuItems.findIndex(item => item.id === itemId)
    if (menuIndex !== -1) {
      mockMenuItems.splice(menuIndex, 1)
    }
  },

  async uploadMenuItemPhoto(hotelId, itemId, file) {
    await new Promise(resolve => setTimeout(resolve, 1000))
    try {
      // Convert file to base64
      const base64Url = await fileToBase64(file)
      return base64Url
    } catch (error) {
      console.error('Error uploading menu photo:', error)
      // Fallback to placeholder
      return `https://picsum.photos/seed/menu_${Date.now()}/400/300.jpg`
    }
  }
}

// Mock Admin Services
export const adminService = {
  async getAdmin(username) {
    await new Promise(resolve => setTimeout(resolve, 500))
    return mockAdmin.username === username ? mockAdmin : null
  }
}
