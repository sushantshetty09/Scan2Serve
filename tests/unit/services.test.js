import { beforeEach, describe, expect, test, vi } from 'vitest'

const fs = vi.hoisted(() => ({
  addDoc: vi.fn(async () => ({ id: 'new-id' })),
  setDoc: vi.fn(async () => {}),
  updateDoc: vi.fn(async () => {}),
  deleteDoc: vi.fn(async () => {}),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  getCountFromServer: vi.fn(),
  onSnapshot: vi.fn()
}))

vi.mock('firebase/firestore', () => ({
  ...fs,
  collection: (_db, ...path) => ({ path: path.join('/') }),
  doc: (_db, ...path) => ({ path: path.join('/') }),
  query: (ref, ...constraints) => ({ ref, constraints }),
  where: (field, op, value) => ({ field, op, value }),
  orderBy: (field, dir) => ({ orderBy: field, dir }),
  limit: (n) => ({ limit: n }),
  documentId: () => '__id__',
  increment: (n) => ({ increment: n }),
  serverTimestamp: () => 'SERVER_TS',
  Timestamp: { fromDate: (d) => ({ toDate: () => d }), fromMillis: (ms) => ({ ms }) }
}))

const st = vi.hoisted(() => ({
  uploadBytes: vi.fn(async () => {}),
  getDownloadURL: vi.fn(async () => 'https://cdn/photo.jpg'),
  deleteObject: vi.fn(async () => {})
}))

vi.mock('firebase/storage', () => ({ ...st, ref: (_s, path) => ({ path }) }))
vi.mock('../../src/firebase/config', () => ({ db: {}, storage: {} }))

const {
  adminService,
  feedbackService,
  hotelService,
  menuService,
  orderService,
  serviceRequestService,
  statsService
} = await import('../../src/firebase/services')

beforeEach(() => {
  Object.values(fs).forEach((m) => m.mockClear())
  Object.values(st).forEach((m) => m.mockClear())
})

const line = (overrides) => ({ itemId: 'i1', name: 'Dosa', price: 60, quantity: 2, ...overrides })

describe('orderService.placeOrder', () => {
  test('writes a sanitised new order and returns its id', async () => {
    const id = await orderService.placeOrder({
      hotelId: 'h1',
      tableNumber: '12345678901234',
      lines: [line({ quantity: 2.7 }), line({ itemId: 'i2', name: 'Tea', price: 19.999, quantity: 999 })],
      customerName: '  Asha  ',
      note: 'less spicy'
    })
    expect(id).toBe('new-id')
    const [ref, data] = fs.addDoc.mock.calls[0]
    expect(ref.path).toBe('orders')
    expect(data).toMatchObject({
      hotelId: 'h1',
      tableNumber: '1234567890',
      status: 'new',
      customerName: 'Asha',
      note: 'less spicy',
      itemCount: 52,
      createdAt: 'SERVER_TS'
    })
    expect(data.items.map((i) => i.quantity)).toEqual([2, 50])
    expect(data.total).toBe(Math.round((120 + 19.999 * 50) * 100) / 100)
  })

  test('rejects an empty cart and a cart over 50 lines', async () => {
    await expect(orderService.placeOrder({ hotelId: 'h1', tableNumber: '1', lines: [] })).rejects.toThrow('Invalid cart')
    const many = Array.from({ length: 51 }, (_, i) => line({ itemId: `i${i}` }))
    await expect(orderService.placeOrder({ hotelId: 'h1', tableNumber: '1', lines: many })).rejects.toThrow('Invalid cart')
    expect(fs.addDoc).not.toHaveBeenCalled()
  })

  test('updates status with a server timestamp', async () => {
    await orderService.updateStatus('o1', 'ready')
    expect(fs.updateDoc).toHaveBeenCalledWith({ path: 'orders/o1' }, { status: 'ready', updatedAt: 'SERVER_TS' })
  })
})

describe('feedbackService.submit', () => {
  test('uses the order id as doc id so an order is rated once', async () => {
    await feedbackService.submit({ hotelId: 'h1', orderId: 'o1', tableNumber: '3', rating: 7.2, comment: ' great ' })
    const [ref, data] = fs.setDoc.mock.calls[0]
    expect(ref.path).toBe('feedback/o1')
    expect(data).toMatchObject({ rating: 5, comment: 'great', orderId: 'o1', tableNumber: '3' })
  })

  test('creates a random doc for general feedback and clamps low ratings', async () => {
    await feedbackService.submit({ hotelId: 'h1', rating: -3 })
    const [ref, data] = fs.addDoc.mock.calls[0]
    expect(ref.path).toBe('feedback')
    expect(data).toMatchObject({ rating: 1, orderId: '', comment: '', tableNumber: '' })
  })
})

describe('hotelService', () => {
  test('creates a pending free hotel keyed by owner uid with a random QR id', async () => {
    await hotelService.createHotel('uid1', {
      hotelName: ' Spice Hub ', ownerName: 'Ravi', email: ' Ravi@Mail.COM ',
      phone: '99', address: 'MG Road', description: 'Biryani'
    })
    const [ref, data] = fs.setDoc.mock.calls[0]
    expect(ref.path).toBe('hotels/uid1')
    expect(data).toMatchObject({
      hotelName: 'Spice Hub', email: 'ravi@mail.com', userId: 'uid1',
      approvalStatus: 'pending', isActive: true, plan: 'free', tableCount: 10, acceptingOrders: true
    })
    expect(data.qrCodeId).toMatch(/^[a-z2-9]{12}$/)
  })

  test('getHotel returns null for a missing doc and includes the id otherwise', async () => {
    fs.getDoc.mockResolvedValueOnce({ exists: () => false })
    expect(await hotelService.getHotel('x')).toBeNull()
    fs.getDoc.mockResolvedValueOnce({ exists: () => true, id: 'x', data: () => ({ hotelName: 'A' }) })
    expect(await hotelService.getHotel('x')).toEqual({ id: 'x', hotelName: 'A' })
  })

  test('QR lookup only matches approved, active hotels', async () => {
    fs.getDocs.mockResolvedValueOnce({ empty: true, docs: [] })
    expect(await hotelService.getHotelByQrId('qr')).toBeNull()
    const { constraints } = fs.getDocs.mock.calls[0][0]
    expect(constraints).toEqual(expect.arrayContaining([
      { field: 'qrCodeId', op: '==', value: 'qr' },
      { field: 'approvalStatus', op: '==', value: 'approved' },
      { field: 'isActive', op: '==', value: true }
    ]))
  })

  test('rejects non-image and oversized uploads before touching storage', async () => {
    await expect(hotelService.uploadHotelPhoto('u', { type: 'application/pdf', size: 10, name: 'a.pdf' }))
      .rejects.toThrow('image')
    await expect(hotelService.uploadHotelPhoto('u', { type: 'image/png', size: 6 * 1024 * 1024, name: 'a.png' }))
      .rejects.toThrow('5 MB')
    expect(st.uploadBytes).not.toHaveBeenCalled()
  })

  test('uploads a valid image under the owner folder and returns its URL', async () => {
    const url = await hotelService.uploadHotelPhoto('u1', { type: 'image/png', size: 1000, name: 'my photo!.png' })
    expect(url).toBe('https://cdn/photo.jpg')
    expect(st.uploadBytes.mock.calls[0][0].path).toMatch(/^hotels\/u1\/photos\/\d+_my_photo_.png$/)
  })

  test('deleting an already-missing photo is not an error', async () => {
    st.deleteObject.mockRejectedValueOnce({ code: 'storage/object-not-found' })
    await expect(hotelService.deleteHotelPhoto('https://x')).resolves.toBeUndefined()
    st.deleteObject.mockRejectedValueOnce({ code: 'storage/unauthorized' })
    await expect(hotelService.deleteHotelPhoto('https://x')).rejects.toEqual({ code: 'storage/unauthorized' })
  })
})

describe('menuService', () => {
  test('normalises item fields before saving', async () => {
    await menuService.addMenuItem('h1', {
      itemName: ' Paneer ', price: '250', offerPrice: '', category: 'Main Course',
      isAvailable: 1, isVeg: 'yes', isSpecial: 0, spiceLevel: '2'
    })
    const data = fs.addDoc.mock.calls[0][1]
    expect(data).toMatchObject({
      itemName: 'Paneer', price: 250, offerPrice: null, isAvailable: true, isVeg: true,
      isSpecial: false, spiceLevel: 2, description: '', itemPhotoUrl: '', hotelId: 'h1'
    })
  })

  test('keeps a numeric offer price and sorts items by name', async () => {
    await menuService.updateMenuItem('m1', { itemName: 'A', price: 10, offerPrice: '8', category: 'X' })
    expect(fs.updateDoc.mock.calls[0][1].offerPrice).toBe(8)

    fs.getDocs.mockResolvedValueOnce({
      docs: [{ id: '2', data: () => ({ itemName: 'Tea' }) }, { id: '1', data: () => ({ itemName: 'Dosa' }) }]
    })
    expect((await menuService.getMenuItems('h1')).map((i) => i.itemName)).toEqual(['Dosa', 'Tea'])
  })
})

describe('serviceRequestService and adminService', () => {
  test('creates an open waiter request', async () => {
    await serviceRequestService.create({ hotelId: 'h1', tableNumber: 4, type: 'waiter' })
    expect(fs.addDoc.mock.calls[0][1]).toEqual({ hotelId: 'h1', tableNumber: '4', type: 'waiter', status: 'open', createdAt: 'SERVER_TS' })
  })

  test('approval also reactivates and stamps approvedAt; rejection does not', async () => {
    await adminService.setHotelStatus('h1', 'approved')
    expect(fs.updateDoc.mock.calls[0][1]).toMatchObject({ approvalStatus: 'approved', isActive: true, approvedAt: 'SERVER_TS' })
    await adminService.setHotelStatus('h1', 'rejected')
    expect(fs.updateDoc.mock.calls[1][1]).not.toHaveProperty('approvedAt')
  })

  test('isAdmin reflects whether the admin doc exists', async () => {
    fs.getDoc.mockResolvedValueOnce({ exists: () => true })
    expect(await adminService.isAdmin('a')).toBe(true)
  })
})

describe('live listeners and queries', () => {
  const snap = (docs) => ({ docs: docs.map(([id, data]) => ({ id, data: () => data })) })

  test('watchOrder maps a missing doc to null and forwards errors', () => {
    const onChange = vi.fn()
    const onError = vi.fn()
    orderService.watchOrder('o1', onChange, onError)
    const [ref, next, error] = fs.onSnapshot.mock.calls[0]
    expect(ref.path).toBe('orders/o1')
    next({ exists: () => false })
    next({ exists: () => true, id: 'o1', data: () => ({ status: 'ready' }) })
    expect(onChange.mock.calls).toEqual([[null], [{ id: 'o1', status: 'ready' }]])
    expect(error).toBe(onError)
  })

  test('watchRecentOrders scopes to the hotel and newest first', () => {
    const onChange = vi.fn()
    orderService.watchRecentOrders('h1', onChange)
    const [q, next] = fs.onSnapshot.mock.calls[0]
    expect(q.constraints).toEqual(expect.arrayContaining([
      { field: 'hotelId', op: '==', value: 'h1' },
      { orderBy: 'createdAt', dir: 'desc' }
    ]))
    next(snap([['a', { total: 1 }]]))
    expect(onChange).toHaveBeenCalledWith([{ id: 'a', total: 1 }])
  })

  test('watchOpen returns open requests oldest first, pending timestamps first', () => {
    const onChange = vi.fn()
    serviceRequestService.watchOpen('h1', onChange)
    const next = fs.onSnapshot.mock.calls[0][1]
    next(snap([
      ['late', { createdAt: { toMillis: () => 200 } }],
      ['early', { createdAt: { toMillis: () => 100 } }],
      ['pending', { createdAt: null }]
    ]))
    expect(onChange.mock.calls[0][0].map((r) => r.id)).toEqual(['pending', 'early', 'late'])
  })

  test('resolve marks a request resolved', async () => {
    await serviceRequestService.resolve('r1')
    expect(fs.updateDoc).toHaveBeenCalledWith({ path: 'serviceRequests/r1' }, { status: 'resolved', resolvedAt: 'SERVER_TS' })
  })

  test('getOrdersSince and feedback getRecent filter by hotel', async () => {
    fs.getDocs.mockResolvedValue(snap([['x', { total: 5 }]]))
    expect(await orderService.getOrdersSince('h1', 7)).toEqual([{ id: 'x', total: 5 }])
    expect(await feedbackService.getRecent('h1', 10)).toEqual([{ id: 'x', total: 5 }])
    expect(fs.getDocs.mock.calls[1][0].constraints).toContainEqual({ limit: 10 })
    fs.getDocs.mockReset()
  })

  test('getDailyScans queries by date-keyed doc id', async () => {
    fs.getDocs.mockResolvedValueOnce(snap([['2026-01-01', { scans: 3 }]]))
    expect(await statsService.getDailyScans('h1', 7)).toEqual([{ id: '2026-01-01', scans: 3 }])
    const q = fs.getDocs.mock.calls[0][0]
    expect(q.ref.path).toBe('hotelStats/h1/daily')
    expect(q.constraints[0]).toMatchObject({ field: '__id__', op: '>=' })
  })

  test('getPlatformStats returns order and feedback counts', async () => {
    fs.getCountFromServer
      .mockResolvedValueOnce({ data: () => ({ count: 12 }) })
      .mockResolvedValueOnce({ data: () => ({ count: 4 }) })
    expect(await adminService.getPlatformStats(30)).toEqual({ orders: 12, feedback: 4 })
  })

  test('getAllHotels lists newest first', async () => {
    fs.getDocs.mockResolvedValueOnce(snap([['h1', { hotelName: 'A' }]]))
    expect(await hotelService.getAllHotels()).toEqual([{ id: 'h1', hotelName: 'A' }])
    expect(fs.getDocs.mock.calls[0][0].constraints).toContainEqual({ orderBy: 'createdAt', dir: 'desc' })
  })

  test('simple writers send the expected fields', async () => {
    await hotelService.updateHotel('h1', { phone: '1' })
    await adminService.setHotelActive('h1', false)
    await adminService.setHotelPlan('h1', 'pro')
    await menuService.setAvailability('m1', false)
    await menuService.deleteMenuItem('m1')
    expect(fs.updateDoc.mock.calls.map((c) => c[1])).toEqual([
      { phone: '1', updatedAt: 'SERVER_TS' },
      { isActive: false, updatedAt: 'SERVER_TS' },
      { plan: 'pro', updatedAt: 'SERVER_TS' },
      { isAvailable: false, updatedAt: 'SERVER_TS' }
    ])
    expect(fs.deleteDoc).toHaveBeenCalledWith({ path: 'menuItems/m1' })
  })

  test('menu photos go under the menu folder', async () => {
    await menuService.uploadMenuItemPhoto('h1', { type: 'image/jpeg', size: 10, name: 'dish.jpg' })
    expect(st.uploadBytes.mock.calls[0][0].path).toMatch(/^hotels\/h1\/menu\//)
  })
})

describe('statsService.recordScan', () => {
  test('counts once per browser session per day', async () => {
    const store = new Map()
    vi.stubGlobal('sessionStorage', { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) })
    await statsService.recordScan('h1')
    await statsService.recordScan('h1')
    expect(fs.setDoc).toHaveBeenCalledTimes(1)
    const [ref, data, options] = fs.setDoc.mock.calls[0]
    expect(ref.path).toMatch(/^hotelStats\/h1\/daily\/\d{4}-\d{2}-\d{2}$/)
    expect(data).toEqual({ scans: { increment: 1 } })
    expect(options).toEqual({ merge: true })
    vi.unstubAllGlobals()
  })
})
