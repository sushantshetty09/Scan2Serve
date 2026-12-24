// Seeds the LOCAL Firebase emulators with demo data. Never points at a real project.
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc, Timestamp, writeBatch } from 'firebase/firestore'

const PROJECT_ID = 'demo-scan2serves'
const AUTH_URL = 'http://127.0.0.1:9099'
const PASSWORD = 'demo1234'

const signUp = async (email) => {
  const res = await fetch(`${AUTH_URL}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-api-key`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: PASSWORD, returnSecureToken: true })
  })
  const body = await res.json()
  if (!res.ok) throw new Error(`Auth emulator signUp failed for ${email}: ${body.error?.message}`)
  return body.localId
}

const clearAuth = () =>
  fetch(`${AUTH_URL}/emulator/v1/projects/${PROJECT_ID}/accounts`, { method: 'DELETE' })

const ago = (days, hour, minute = 0) => {
  const d = new Date()
  d.setDate(d.getDate() - days)
  d.setHours(hour, minute, 0, 0)
  return Timestamp.fromDate(d)
}

const dayKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

const img = (id) => `https://images.unsplash.com/${id}?w=400&auto=format&fit=crop`

const MENU = [
  ['Paneer Tikka', 'Cottage cheese marinated in spiced yoghurt, char-grilled in the tandoor', 260, 229, 'Starters', true, 2, true, 'photo-1567188040759-fb8a883dc6d8'],
  ['Chicken 65', 'Crispy fried chicken tossed with curry leaves and red chillies', 280, null, 'Starters', false, 3, false, 'photo-1610057099443-fde8c4d50f91'],
  ['Hara Bhara Kebab', 'Spinach, peas and potato patties', 210, null, 'Starters', true, 1, false, null],
  ['Tomato Shorba', 'Slow-cooked tomato soup with roasted cumin', 140, null, 'Soups', true, 1, false, null],
  ['Butter Chicken', 'Tandoori chicken in a rich tomato, butter and cream gravy', 360, null, 'Main Course', false, 1, true, 'photo-1603894584373-5ac82b2ae398'],
  ['Dal Makhani', 'Black lentils simmered overnight with butter and cream', 260, null, 'Main Course', true, 0, false, 'photo-1546833999-b9f581a1996d'],
  ['Kadai Paneer', 'Paneer with capsicum and freshly ground kadai masala', 300, null, 'Main Course', true, 2, false, null],
  ['Hyderabadi Chicken Biryani', 'Dum-cooked basmati with chicken, saffron and fried onions', 340, 299, 'Rice & Biryani', false, 2, true, 'photo-1563379091339-03b21ab4a4f8'],
  ['Veg Pulao', 'Fragrant basmati with seasonal vegetables', 220, null, 'Rice & Biryani', true, 0, false, null],
  ['Butter Naan', 'Soft tandoor bread brushed with butter', 60, null, 'Breads', true, 0, false, null],
  ['Garlic Naan', 'Naan topped with garlic and coriander', 70, null, 'Breads', true, 0, false, null],
  ['Gulab Jamun', 'Two warm milk dumplings in rose-cardamom syrup', 110, null, 'Desserts', true, 0, false, 'photo-1601303516534-bf4d8b2a5f2b'],
  ['Masala Chai', 'Ginger and cardamom tea', 50, null, 'Beverages', true, 0, false, null],
  ['Sweet Lassi', 'Chilled churned yoghurt drink', 90, null, 'Beverages', true, 0, false, null],
  ['Mutton Rogan Josh', 'Kashmiri slow-cooked mutton curry', 420, null, 'Main Course', false, 2, false, null]
]

const main = async () => {
  const env = await initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { host: '127.0.0.1', port: 8080 }
  })

  await env.clearFirestore()
  await clearAuth()

  const adminUid = await signUp('admin@demo.com')
  const ownerUid = await signUp('owner@demo.com')
  const pendingUid = await signUp('pending@demo.com')

  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'admins', adminUid), { name: 'Platform Admin' })

    const baseHotel = {
      hotelPhotos: [img('photo-1517248135467-4c7edcad34c4'), img('photo-1414235077428-338989a2e8c0'), img('photo-1552566626-52f8b828add9')],
      profilePhotoUrl: img('photo-1555396273-367ea4eb4db5'),
      tableCount: 12,
      acceptingOrders: true,
      isActive: true,
      plan: 'free'
    }

    await setDoc(doc(db, 'hotels', ownerUid), {
      ...baseHotel,
      hotelName: 'Spice Garden',
      ownerName: 'Ravi Kumar',
      email: 'owner@demo.com',
      phone: '+91 98765 43210',
      address: '12 MG Road, Bengaluru, Karnataka 560001',
      description: 'North Indian and Hyderabadi classics, cooked fresh in our tandoor since 2012.',
      openingHours: '11:30 AM – 11:00 PM',
      frameStyle: 'royal',
      qrCodeId: 'spicegarden1',
      userId: ownerUid,
      approvalStatus: 'approved',
      approvedAt: ago(30, 10),
      createdAt: ago(31, 10)
    })

    await setDoc(doc(db, 'hotels', pendingUid), {
      ...baseHotel,
      hotelPhotos: [],
      hotelName: 'Coastal Curry House',
      ownerName: 'Meera Shetty',
      email: 'pending@demo.com',
      phone: '+91 91234 56789',
      address: '5 Beach Road, Mangaluru',
      description: 'Mangalorean seafood and coastal thalis.',
      openingHours: '',
      frameStyle: 'botanical',
      qrCodeId: 'coastalcurry',
      userId: pendingUid,
      approvalStatus: 'pending',
      createdAt: ago(0, 9)
    })

    const batch = writeBatch(db)
    const items = MENU.map(([itemName, description, price, offerPrice, category, isVeg, spiceLevel, isSpecial, photo], i) => {
      const id = `item${i + 1}`
      batch.set(doc(db, 'menuItems', id), {
        hotelId: ownerUid, itemName, description, price, offerPrice, category, isVeg, spiceLevel, isSpecial,
        isAvailable: itemName !== 'Mutton Rogan Josh',
        itemPhotoUrl: photo ? img(photo) : '',
        createdAt: ago(30, 11)
      })
      return { id, name: itemName, price: offerPrice ?? price }
    })

    // ~3 weeks of order history for analytics, plus live orders for the kitchen board.
    const pick = (i) => items[i % (items.length - 1)]
    let n = 0
    const addOrder = (createdAt, status, lines, table, extra = {}) => {
      n += 1
      const orderLines = lines.map(([idx, quantity]) => ({ itemId: pick(idx).id, name: pick(idx).name, price: pick(idx).price, quantity }))
      batch.set(doc(db, 'orders', `demo-order-${n}`), {
        hotelId: ownerUid,
        tableNumber: String(table),
        items: orderLines,
        itemCount: orderLines.reduce((s, l) => s + l.quantity, 0),
        total: orderLines.reduce((s, l) => s + l.price * l.quantity, 0),
        status,
        customerName: '',
        note: '',
        createdAt,
        ...extra
      })
      return `demo-order-${n}`
    }

    for (let day = 20; day >= 1; day -= 1) {
      const perDay = 3 + ((day * 7) % 6)
      for (let k = 0; k < perDay; k += 1) {
        const hour = [13, 13, 14, 20, 20, 21, 19, 12][k % 8]
        addOrder(ago(day, hour, (k * 13) % 60), k === 5 ? 'cancelled' : 'served',
          [[k + day, 1 + (k % 2)], [k + day + 4, 1], [9, 2]], 1 + ((k + day) % 12))
      }
      batch.set(doc(db, 'hotelStats', ownerUid, 'daily', dayKey(ago(day, 12).toDate())), { scans: perDay * 2 + (day % 5) })
    }

    const now = new Date()
    const minsAgo = (m) => Timestamp.fromDate(new Date(now.getTime() - m * 60000))
    addOrder(minsAgo(2), 'new', [[4, 1], [9, 3], [12, 2]], 5, { customerName: 'Anita', note: 'Less spicy please' })
    addOrder(minsAgo(6), 'new', [[7, 2], [13, 2]], 8)
    addOrder(minsAgo(14), 'preparing', [[0, 1], [5, 1], [10, 2]], 2, { customerName: 'Rahul' })
    addOrder(minsAgo(24), 'preparing', [[1, 2], [12, 1]], 11)
    addOrder(minsAgo(31), 'ready', [[11, 2], [12, 2]], 3)
    const servedId = addOrder(minsAgo(55), 'served', [[4, 1], [9, 2]], 7)
    batch.set(doc(db, 'hotelStats', ownerUid, 'daily', dayKey(now)), { scans: 14 })

    batch.set(doc(db, 'serviceRequests', 'demo-req-1'), { hotelId: ownerUid, tableNumber: '6', type: 'waiter', status: 'open', createdAt: minsAgo(1) })
    batch.set(doc(db, 'serviceRequests', 'demo-req-2'), { hotelId: ownerUid, tableNumber: '7', type: 'bill', status: 'open', createdAt: minsAgo(3) })

    const reviews = [
      [5, 'Butter chicken was outstanding. Ordering from the table was so easy!'],
      [4, 'Great biryani, a little slow on a Friday night.'],
      [5, 'Loved the paneer tikka.'],
      [3, 'Food good, naan arrived cold.'],
      [5, ''],
      [4, 'Nice ambience and quick service.']
    ]
    reviews.forEach(([rating, comment], i) => {
      batch.set(doc(db, 'feedback', `demo-fb-${i}`), {
        hotelId: ownerUid, orderId: '', tableNumber: String(i + 1), rating, comment, createdAt: ago(i * 2 + 1, 21)
      })
    })
    void servedId
    await batch.commit()
  })

  await env.cleanup()

  console.log(`
Demo data loaded.

  Customer menu (table 5): http://localhost:5173/menu/spicegarden1?table=5
  Restaurant login:        http://localhost:5173/hotel/login   owner@demo.com / ${PASSWORD}
  Pending restaurant:      pending@demo.com / ${PASSWORD}
  Admin login:             http://localhost:5173/admin/login   admin@demo.com / ${PASSWORD}
  Emulator data viewer:    http://127.0.0.1:4000
`)
}

main().catch((err) => {
  console.error(err.message)
  process.exit(1)
})
