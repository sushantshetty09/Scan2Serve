import { afterAll, beforeAll, beforeEach, describe, test } from 'vitest'
import { assertFails, assertSucceeds } from '@firebase/rules-unit-testing'
import {
  addDoc, collection, deleteDoc, doc, getDoc, getDocs, increment, query,
  serverTimestamp, setDoc, Timestamp, updateDoc, where
} from 'firebase/firestore'
import { createEnv, hotel, seed } from './setup'

let env
const anon = () => env.unauthenticatedContext().firestore()
const as = (uid, email = `${uid}@a.com`) => env.authenticatedContext(uid, { email }).firestore()
const owner = () => as('hotelA', 'owner@a.com')
const admin = () => as('admin1')

beforeAll(async () => { env = await createEnv() })
afterAll(async () => { await env.cleanup() })
beforeEach(async () => {
  await env.clearFirestore()
  await seed(env)
})

const newOrder = (overrides = {}) => ({
  hotelId: 'hotelA',
  tableNumber: '4',
  items: [{ itemId: 'm1', name: 'Dosa', price: 60, quantity: 2 }],
  itemCount: 2,
  total: 120,
  status: 'new',
  customerName: '',
  note: '',
  createdAt: serverTimestamp(),
  ...overrides
})

describe('admins', () => {
  test('a user can read only their own admin doc', async () => {
    await assertSucceeds(getDoc(doc(admin(), 'admins/admin1')))
    await assertSucceeds(getDoc(doc(as('someone'), 'admins/someone')))
    await assertFails(getDoc(doc(as('someone'), 'admins/admin1')))
  })

  test('nobody can create admins from the client, not even admins', async () => {
    await assertFails(setDoc(doc(as('hacker'), 'admins/hacker'), { name: 'x' }))
    await assertFails(setDoc(doc(admin(), 'admins/other'), { name: 'x' }))
  })
})

describe('hotels: registration', () => {
  const registration = (overrides = {}) => {
    const data = { ...hotel({ approvalStatus: 'pending', userId: 'newOwner', email: 'new@a.com', qrCodeId: 'qrcodennnnnn' }), createdAt: serverTimestamp() }
    return { ...data, ...overrides }
  }

  test('an owner can register a pending free hotel under their own uid', async () => {
    await assertSucceeds(setDoc(doc(as('newOwner', 'new@a.com'), 'hotels/newOwner'), registration()))
  })

  test('cannot register already approved, on Pro, or for someone else', async () => {
    const db = as('newOwner', 'new@a.com')
    await assertFails(setDoc(doc(db, 'hotels/newOwner'), registration({ approvalStatus: 'approved' })))
    await assertFails(setDoc(doc(db, 'hotels/newOwner'), registration({ plan: 'pro' })))
    await assertFails(setDoc(doc(db, 'hotels/someoneElse'), registration({ userId: 'someoneElse' })))
    await assertFails(setDoc(doc(db, 'hotels/newOwner'), registration({ email: 'spoof@a.com' })))
  })

  test('anonymous users cannot register', async () => {
    await assertFails(setDoc(doc(anon(), 'hotels/x'), registration({ userId: 'x' })))
  })
})

describe('hotels: updates', () => {
  test('owner can edit profile fields', async () => {
    await assertSucceeds(updateDoc(doc(owner(), 'hotels/hotelA'), { phone: '123', tableCount: 15, acceptingOrders: false, updatedAt: serverTimestamp() }))
  })

  test('owner cannot approve themselves, change plan, QR id, or exceed limits', async () => {
    const ref = doc(owner(), 'hotels/hotelA')
    await assertFails(updateDoc(doc(as('hotelP'), 'hotels/hotelP'), { approvalStatus: 'approved' }))
    await assertFails(updateDoc(ref, { plan: 'pro' }))
    await assertFails(updateDoc(ref, { qrCodeId: 'stolenqrcode' }))
    await assertFails(updateDoc(ref, { isActive: false }))
    await assertFails(updateDoc(doc(as('hotelP'), 'hotels/hotelP'), { approvedAt: serverTimestamp() }))
    await assertFails(updateDoc(ref, { hotelPhotos: ['1', '2', '3', '4', '5', '6', '7'] }))
    await assertFails(updateDoc(ref, { tableCount: 500 }))
    await assertFails(updateDoc(ref, { frameStyle: 'neon' }))
  })

  test('another owner cannot edit this hotel', async () => {
    await assertFails(updateDoc(doc(as('hotelC'), 'hotels/hotelA'), { phone: '1' }))
  })

  test('admin can approve, deactivate and change plan but not edit the profile', async () => {
    await assertSucceeds(updateDoc(doc(admin(), 'hotels/hotelP'), { approvalStatus: 'approved', approvedAt: serverTimestamp(), isActive: true }))
    await assertSucceeds(updateDoc(doc(admin(), 'hotels/hotelA'), { isActive: false, plan: 'pro' }))
    await assertFails(updateDoc(doc(admin(), 'hotels/hotelA'), { hotelName: 'Renamed' }))
    await assertFails(updateDoc(doc(admin(), 'hotels/hotelA'), { approvalStatus: 'banana' }))
  })
})

describe('hotels: reads', () => {
  test('public can read approved active hotels but not pending ones', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'hotels/hotelA')))
    await assertFails(getDoc(doc(anon(), 'hotels/hotelP')))
    await assertSucceeds(getDoc(doc(as('hotelP'), 'hotels/hotelP')))
    await assertSucceeds(getDoc(doc(admin(), 'hotels/hotelP')))
  })

  test('public QR lookup works only with the approved+active filters', async () => {
    const hotels = collection(anon(), 'hotels')
    await assertSucceeds(getDocs(query(hotels, where('qrCodeId', '==', 'qrcodeaaaaaa'), where('approvalStatus', '==', 'approved'), where('isActive', '==', true))))
    await assertFails(getDocs(query(hotels, where('qrCodeId', '==', 'qrcodeaaaaaa'))))
    await assertFails(getDocs(hotels))
  })

  test('admin can list all hotels', async () => {
    await assertSucceeds(getDocs(collection(admin(), 'hotels')))
  })

  test('only admin can delete a hotel', async () => {
    await assertFails(deleteDoc(doc(owner(), 'hotels/hotelA')))
    await assertSucceeds(deleteDoc(doc(admin(), 'hotels/hotelA')))
  })
})

describe('menuItems', () => {
  const item = (overrides = {}) => ({
    hotelId: 'hotelA', itemName: 'Dosa', description: '', category: 'Breakfast', price: 60, offerPrice: null,
    isAvailable: true, isVeg: true, isSpecial: false, spiceLevel: 1, itemPhotoUrl: '', createdAt: serverTimestamp(), ...overrides
  })

  test('owner can add a valid item; invalid items are rejected', async () => {
    const items = collection(owner(), 'menuItems')
    await assertSucceeds(addDoc(items, item()))
    await assertSucceeds(addDoc(items, item({ offerPrice: 50 })))
    await assertFails(addDoc(items, item({ spiceLevel: 7 })))
    await assertFails(addDoc(items, item({ price: -1 })))
    await assertFails(addDoc(items, item({ itemName: '' })))
    await assertFails(addDoc(items, item({ isVeg: 'yes' })))
  })

  test('cannot add items to another hotel', async () => {
    await assertFails(addDoc(collection(as('hotelC'), 'menuItems'), item()))
    await assertFails(addDoc(collection(anon(), 'menuItems'), item()))
  })

  test('anyone can read; only the owning hotel can edit or delete, and cannot move items', async () => {
    const ref = await addDoc(collection(owner(), 'menuItems'), item())
    await assertSucceeds(getDoc(doc(anon(), `menuItems/${ref.id}`)))
    await assertFails(updateDoc(doc(as('hotelC'), `menuItems/${ref.id}`), { price: 1 }))
    await assertFails(deleteDoc(doc(as('hotelC'), `menuItems/${ref.id}`)))
    await assertFails(updateDoc(doc(owner(), `menuItems/${ref.id}`), { hotelId: 'hotelC' }))
    await assertSucceeds(updateDoc(doc(owner(), `menuItems/${ref.id}`), { isAvailable: false }))
    await assertSucceeds(deleteDoc(doc(owner(), `menuItems/${ref.id}`)))
  })
})

describe('orders', () => {
  test('a customer without login can place an order at an open hotel', async () => {
    await assertSucceeds(addDoc(collection(anon(), 'orders'), newOrder()))
  })

  test('rejects orders for pending hotels, paused hotels and missing hotels', async () => {
    const orders = collection(anon(), 'orders')
    await assertFails(addDoc(orders, newOrder({ hotelId: 'hotelP' })))
    await assertFails(addDoc(orders, newOrder({ hotelId: 'hotelC' })))
    await assertFails(addDoc(orders, newOrder({ hotelId: 'nope' })))
  })

  test('rejects tampered orders', async () => {
    const orders = collection(anon(), 'orders')
    await assertFails(addDoc(orders, newOrder({ status: 'served' })))
    await assertFails(addDoc(orders, newOrder({ items: [] })))
    await assertFails(addDoc(orders, newOrder({ total: -5 })))
    await assertFails(addDoc(orders, newOrder({ tableNumber: '' })))
    await assertFails(addDoc(orders, newOrder({ note: 'x'.repeat(301) })))
    await assertFails(addDoc(orders, newOrder({ paid: true })))
    await assertFails(addDoc(orders, newOrder({ createdAt: Timestamp.fromDate(new Date(2000, 0, 1)) })))
  })

  test('anyone can track an order by id, but only the hotel can list its orders', async () => {
    await assertSucceeds(getDoc(doc(anon(), 'orders/order1')))
    await assertFails(getDocs(collection(anon(), 'orders')))
    await assertSucceeds(getDocs(query(collection(owner(), 'orders'), where('hotelId', '==', 'hotelA'))))
    await assertFails(getDocs(query(collection(as('hotelC'), 'orders'), where('hotelId', '==', 'hotelA'))))
    await assertSucceeds(getDocs(collection(admin(), 'orders')))
  })

  test('only the hotel can change status, and only the status', async () => {
    const ref = (db) => doc(db, 'orders/order1')
    await assertSucceeds(updateDoc(ref(owner()), { status: 'preparing', updatedAt: serverTimestamp() }))
    await assertFails(updateDoc(ref(owner()), { status: 'lost' }))
    await assertFails(updateDoc(ref(owner()), { total: 1 }))
    await assertFails(updateDoc(ref(anon()), { status: 'cancelled' }))
    await assertFails(updateDoc(ref(as('hotelC')), { status: 'cancelled' }))
    await assertFails(deleteDoc(ref(owner())))
  })
})

describe('serviceRequests', () => {
  const request = (overrides = {}) => ({ hotelId: 'hotelA', tableNumber: '4', type: 'waiter', status: 'open', createdAt: serverTimestamp(), ...overrides })

  test('customers can call a waiter at a live hotel only', async () => {
    const reqs = collection(anon(), 'serviceRequests')
    await assertSucceeds(addDoc(reqs, request()))
    await assertSucceeds(addDoc(reqs, request({ type: 'bill' })))
    await assertFails(addDoc(reqs, request({ type: 'dance' })))
    await assertFails(addDoc(reqs, request({ status: 'resolved' })))
    await assertFails(addDoc(reqs, request({ hotelId: 'hotelP' })))
  })

  test('only the hotel can read and resolve requests', async () => {
    const ref = await env.withSecurityRulesDisabled(async (ctx) => {
      const r = doc(ctx.firestore(), 'serviceRequests/r1')
      await setDoc(r, { ...request(), createdAt: Timestamp.now() })
    })
    void ref
    await assertFails(getDoc(doc(anon(), 'serviceRequests/r1')))
    await assertSucceeds(getDocs(query(collection(owner(), 'serviceRequests'), where('hotelId', '==', 'hotelA'), where('status', '==', 'open'))))
    await assertFails(updateDoc(doc(anon(), 'serviceRequests/r1'), { status: 'resolved' }))
    await assertSucceeds(updateDoc(doc(owner(), 'serviceRequests/r1'), { status: 'resolved', resolvedAt: serverTimestamp() }))
  })
})

describe('feedback', () => {
  const feedback = (overrides = {}) => ({ hotelId: 'hotelA', orderId: '', tableNumber: '4', rating: 5, comment: 'Great', createdAt: serverTimestamp(), ...overrides })

  test('customers can leave general feedback and per-order feedback once', async () => {
    await assertSucceeds(addDoc(collection(anon(), 'feedback'), feedback()))
    await assertSucceeds(setDoc(doc(anon(), 'feedback/order1'), feedback({ orderId: 'order1' })))
    await assertFails(setDoc(doc(anon(), 'feedback/order1'), feedback({ orderId: 'order1', rating: 1 })))
  })

  test('rejects invalid ratings and feedback pinned to another hotel’s order', async () => {
    await assertFails(addDoc(collection(anon(), 'feedback'), feedback({ rating: 6 })))
    await assertFails(addDoc(collection(anon(), 'feedback'), feedback({ rating: 4.5 })))
    await assertFails(setDoc(doc(anon(), 'feedback/order1'), feedback({ orderId: 'order1', hotelId: 'hotelC' })))
    await assertFails(setDoc(doc(anon(), 'feedback/random'), feedback({ orderId: 'order1' })))
  })

  test('only the hotel and admin can read feedback', async () => {
    await assertFails(getDocs(collection(anon(), 'feedback')))
    await assertSucceeds(getDocs(query(collection(owner(), 'feedback'), where('hotelId', '==', 'hotelA'))))
    await assertSucceeds(getDocs(collection(admin(), 'feedback')))
  })
})

describe('hotelStats scan counters', () => {
  const day = (db) => doc(db, 'hotelStats/hotelA/daily/2026-01-01')

  test('public can start and increment a counter by exactly one', async () => {
    await assertSucceeds(setDoc(day(anon()), { scans: increment(1) }, { merge: true }))
    await assertSucceeds(setDoc(day(anon()), { scans: increment(1) }, { merge: true }))
    await assertFails(setDoc(day(anon()), { scans: increment(5) }, { merge: true }))
    await assertFails(setDoc(day(anon()), { scans: 0 }, { merge: true }))
  })

  test('rejects bad day keys and extra fields', async () => {
    await assertFails(setDoc(doc(anon(), 'hotelStats/hotelA/daily/yesterday'), { scans: 1 }))
    await assertFails(setDoc(day(anon()), { scans: 1, bonus: 1 }))
  })

  test('only the hotel and admin can read stats', async () => {
    await assertFails(getDoc(day(anon())))
    await assertSucceeds(getDoc(day(owner())))
    await assertSucceeds(getDoc(day(admin())))
  })
})

describe('everything else', () => {
  test('unknown collections are locked', async () => {
    await assertFails(setDoc(doc(as('hotelA'), 'secrets/x'), { a: 1 }))
    await assertFails(getDoc(doc(admin(), 'secrets/x')))
  })
})
