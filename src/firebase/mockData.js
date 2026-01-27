// Mock data for frontend-only deployment
export const mockHotels = [
  {
    id: 'hotel1',
    hotelName: 'The Royal Palace',
    ownerName: 'John Smith',
    email: 'john@royalpalace.com',
    phone: '+1 234-567-8900',
    address: '123 Main St, New York, NY 10001',
    description: 'Experience luxury dining at its finest with our exquisite cuisine and elegant ambiance.',
    hotelPhotos: [
      'https://images.unsplash.com/photo-1559329007-40df8a9345d8?w=400',
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400'
    ],
    profilePhotoUrl: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400',
    approvalStatus: 'approved',
    isActive: true,
    frameStyle: 'royal',
    qrCodeId: 'hotel_abc123',
    userId: 'user1',
    createdAt: new Date('2024-01-15'),
    approvedAt: new Date('2024-01-16')
  },
  {
    id: 'hotel2',
    hotelName: 'Modern Bistro',
    ownerName: 'Sarah Johnson',
    email: 'sarah@modernbistro.com',
    phone: '+1 234-567-8901',
    address: '456 Oak Ave, Los Angeles, CA 90001',
    description: 'Contemporary dining with innovative dishes and a modern twist on classic favorites.',
    hotelPhotos: [
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400',
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=400'
    ],
    profilePhotoUrl: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400',
    approvalStatus: 'approved',
    isActive: true,
    frameStyle: 'modern',
    qrCodeId: 'hotel_def456',
    userId: 'user2',
    createdAt: new Date('2024-01-10'),
    approvedAt: new Date('2024-01-11')
  },
  {
    id: 'hotel3',
    hotelName: 'Garden Fresh',
    ownerName: 'Mike Wilson',
    email: 'mike@gardenfresh.com',
    phone: '+1 234-567-8902',
    address: '789 Green St, Portland, OR 97201',
    description: 'Farm-to-table dining with fresh, organic ingredients and a beautiful garden setting.',
    hotelPhotos: [
      'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400'
    ],
    profilePhotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
    approvalStatus: 'pending',
    isActive: true,
    frameStyle: 'botanical',
    qrCodeId: 'hotel_ghi789',
    userId: 'user3',
    createdAt: new Date('2024-01-20')
  }
]

export const mockMenuItems = [
  // Royal Palace Menu
  {
    id: 'menu1',
    hotelId: 'user1',
    itemName: 'Grilled Salmon',
    description: 'Fresh Atlantic salmon with herbs and lemon butter',
    price: 28.99,
    category: 'Main Course',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-16')
  },
  {
    id: 'menu2',
    hotelId: 'user1',
    itemName: 'Caesar Salad',
    description: 'Classic Caesar with romaine lettuce, parmesan, and croutons',
    price: 12.99,
    category: 'Salads',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1550304943-4f24f29dd453?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-16')
  },
  {
    id: 'menu3',
    hotelId: 'user1',
    itemName: 'Chocolate Lava Cake',
    description: 'Warm chocolate cake with molten center, served with vanilla ice cream',
    price: 8.99,
    category: 'Desserts',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-16')
  },
  // Modern Bistro Menu
  {
    id: 'menu4',
    hotelId: 'user2',
    itemName: 'Beef Tenderloin',
    description: 'Premium beef tenderloin with red wine reduction and roasted vegetables',
    price: 35.99,
    category: 'Main Course',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1588167333832-56b8c3b5b9b5?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-11')
  },
  {
    id: 'menu5',
    hotelId: 'user2',
    itemName: 'Truffle Risotto',
    description: 'Creamy arborio rice with black truffle and parmesan',
    price: 22.99,
    category: 'Main Course',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1572441712230-b69b4c6c9b75?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-11')
  },
  {
    id: 'menu6',
    hotelId: 'user2',
    itemName: 'Craft Cocktails',
    description: 'Signature cocktails with premium spirits and fresh ingredients',
    price: 14.99,
    category: 'Beverages',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1551024601-b1d8c7b1b6c7?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-11')
  },
  // Garden Fresh Menu
  {
    id: 'menu7',
    hotelId: 'user3',
    itemName: 'Garden Salad',
    description: 'Fresh organic greens with seasonal vegetables and house-made vinaigrette',
    price: 10.99,
    category: 'Salads',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-20')
  },
  {
    id: 'menu8',
    hotelId: 'user3',
    itemName: 'Vegetable Stir Fry',
    description: 'Fresh vegetables stir-fried with ginger and soy sauce',
    price: 16.99,
    category: 'Main Course',
    itemPhotoUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2f197?w=400',
    isAvailable: true,
    createdAt: new Date('2024-01-20')
  }
]

export const mockAdmin = {
  username: 'Sushant',
  profilePhotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400',
  createdAt: new Date('2024-01-01')
}
