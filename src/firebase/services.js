import {
  addDoc,
  collection,
  doc,
  documentId,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  deleteDoc,
  where
} from 'firebase/firestore'
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { db, storage } from './config'
import { MAX_IMAGE_BYTES, MAX_ORDER_LINES } from '../lib/constants'
import { dayKey } from '../lib/format'

const withId = (snap) => ({ id: snap.id, ...snap.data() })
const daysAgo = (days) => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - (days - 1))
  return Timestamp.fromDate(date)
}

const randomId = (length = 12) => {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789'
  const bytes = crypto.getRandomValues(new Uint8Array(length))
  return Array.from(bytes, (b) => alphabet[b % alphabet.length]).join('')
}

const assertImage = (file) => {
  if (!file?.type?.startsWith('image/')) throw new Error('Please choose an image file')
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image must be smaller than 5 MB')
}

const uploadImage = async (path, file) => {
  assertImage(file)
  const safeName = file.name.replace(/[^a-zA-Z0-9.]/g, '_').slice(-60)
  const fileRef = ref(storage, `${path}/${Date.now()}_${safeName}`)
  await uploadBytes(fileRef, file, { contentType: file.type })
  return getDownloadURL(fileRef)
}

// ---------- Hotels (doc id = owner's auth uid) ----------
export const hotelService = {
  async createHotel(uid, data) {
    await setDoc(doc(db, 'hotels', uid), {
      hotelName: data.hotelName.trim(),
      ownerName: data.ownerName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: data.phone.trim(),
      address: data.address.trim(),
      description: data.description.trim(),
      hotelPhotos: [],
      profilePhotoUrl: '',
      frameStyle: 'royal',
      tableCount: 10,
      acceptingOrders: true,
      openingHours: '',
      qrCodeId: randomId(),
      userId: uid,
      approvalStatus: 'pending',
      isActive: true,
      plan: 'free',
      createdAt: serverTimestamp()
    })
  },

  async getHotel(uid) {
    const snap = await getDoc(doc(db, 'hotels', uid))
    return snap.exists() ? withId(snap) : null
  },

  async getHotelByQrId(qrId) {
    const snap = await getDocs(
      query(
        collection(db, 'hotels'),
        where('qrCodeId', '==', qrId),
        where('approvalStatus', '==', 'approved'),
        where('isActive', '==', true),
        limit(1)
      )
    )
    return snap.empty ? null : withId(snap.docs[0])
  },

  async getAllHotels() {
    const snap = await getDocs(query(collection(db, 'hotels'), orderBy('createdAt', 'desc')))
    return snap.docs.map(withId)
  },

  updateHotel(uid, data) {
    return updateDoc(doc(db, 'hotels', uid), { ...data, updatedAt: serverTimestamp() })
  },

  uploadHotelPhoto(uid, file) {
    return uploadImage(`hotels/${uid}/photos`, file)
  },

  async deleteHotelPhoto(url) {
    try {
      await deleteObject(ref(storage, url))
    } catch (error) {
      if (error?.code !== 'storage/object-not-found') throw error
    }
  }
}

// ---------- Admin actions on hotels ----------
export const adminService = {
  async isAdmin(uid) {
    const snap = await getDoc(doc(db, 'admins', uid))
    return snap.exists()
  },

  setHotelStatus(hotelId, approvalStatus) {
    return updateDoc(doc(db, 'hotels', hotelId), {
      approvalStatus,
      ...(approvalStatus === 'approved' ? { approvedAt: serverTimestamp(), isActive: true } : {}),
      updatedAt: serverTimestamp()
    })
  },

  setHotelActive(hotelId, isActive) {
    return updateDoc(doc(db, 'hotels', hotelId), { isActive, updatedAt: serverTimestamp() })
  },

  setHotelPlan(hotelId, plan) {
    return updateDoc(doc(db, 'hotels', hotelId), { plan, updatedAt: serverTimestamp() })
  },

  async getPlatformStats(days = 30) {
    const since = daysAgo(days)
    const [orders, feedback] = await Promise.all([
      getCountFromServer(query(collection(db, 'orders'), where('createdAt', '>=', since))),
      getCountFromServer(query(collection(db, 'feedback'), where('createdAt', '>=', since)))
    ])
    return { orders: orders.data().count, feedback: feedback.data().count }
  }
}

// ---------- Menu ----------
const cleanMenuItem = (data) => ({
  itemName: String(data.itemName).trim(),
  description: String(data.description || '').trim(),
  price: Number(data.price),
  offerPrice: data.offerPrice === '' || data.offerPrice == null ? null : Number(data.offerPrice),
  category: String(data.category).trim(),
  isAvailable: Boolean(data.isAvailable),
  isVeg: Boolean(data.isVeg),
  isSpecial: Boolean(data.isSpecial),
  spiceLevel: Number(data.spiceLevel) || 0,
  itemPhotoUrl: data.itemPhotoUrl || ''
})

export const menuService = {
  addMenuItem(hotelId, data) {
    return addDoc(collection(db, 'menuItems'), {
      ...cleanMenuItem(data),
      hotelId,
      createdAt: serverTimestamp()
    })
  },

  async getMenuItems(hotelId) {
    const snap = await getDocs(query(collection(db, 'menuItems'), where('hotelId', '==', hotelId)))
    return snap.docs.map(withId).sort((a, b) => a.itemName.localeCompare(b.itemName))
  },

  updateMenuItem(itemId, data) {
    return updateDoc(doc(db, 'menuItems', itemId), { ...cleanMenuItem(data), updatedAt: serverTimestamp() })
  },

  setAvailability(itemId, isAvailable) {
    return updateDoc(doc(db, 'menuItems', itemId), { isAvailable, updatedAt: serverTimestamp() })
  },

  deleteMenuItem(itemId) {
    return deleteDoc(doc(db, 'menuItems', itemId))
  },

  uploadMenuItemPhoto(hotelId, file) {
    return uploadImage(`hotels/${hotelId}/menu`, file)
  }
}

// ---------- Orders ----------
export const orderService = {
  /**
   * Public: place an order from the customer menu.
   * @returns {Promise<string>} order id
   */
  async placeOrder({ hotelId, tableNumber, lines, customerName, note }) {
    if (!lines.length || lines.length > MAX_ORDER_LINES) throw new Error('Invalid cart')
    const items = lines.map((l) => ({
      itemId: l.itemId,
      name: String(l.name).slice(0, 100),
      price: Number(l.price),
      quantity: Math.min(50, Math.max(1, Math.floor(Number(l.quantity))))
    }))
    const total = items.reduce((sum, l) => sum + l.price * l.quantity, 0)
    const ref = await addDoc(collection(db, 'orders'), {
      hotelId,
      tableNumber: String(tableNumber).slice(0, 10),
      items,
      itemCount: items.reduce((sum, l) => sum + l.quantity, 0),
      total: Math.round(total * 100) / 100,
      status: 'new',
      customerName: String(customerName || '').trim().slice(0, 60),
      note: String(note || '').trim().slice(0, 300),
      createdAt: serverTimestamp()
    })
    return ref.id
  },

  /** Public: live status of one order. */
  watchOrder(orderId, onChange, onError) {
    return onSnapshot(
      doc(db, 'orders', orderId),
      (snap) => onChange(snap.exists() ? withId(snap) : null),
      onError
    )
  },

  /** Hotel: live feed of the last 24 hours of orders. */
  watchRecentOrders(hotelId, onChange, onError) {
    const since = Timestamp.fromMillis(Date.now() - 24 * 60 * 60 * 1000)
    return onSnapshot(
      query(
        collection(db, 'orders'),
        where('hotelId', '==', hotelId),
        where('createdAt', '>=', since),
        orderBy('createdAt', 'desc')
      ),
      (snap) => onChange(snap.docs.map(withId)),
      onError
    )
  },

  async getOrdersSince(hotelId, days) {
    const snap = await getDocs(
      query(
        collection(db, 'orders'),
        where('hotelId', '==', hotelId),
        where('createdAt', '>=', daysAgo(days)),
        orderBy('createdAt', 'desc')
      )
    )
    return snap.docs.map(withId)
  },

  updateStatus(orderId, status) {
    return updateDoc(doc(db, 'orders', orderId), { status, updatedAt: serverTimestamp() })
  }
}

// ---------- Waiter calls / bill requests ----------
export const serviceRequestService = {
  create({ hotelId, tableNumber, type }) {
    return addDoc(collection(db, 'serviceRequests'), {
      hotelId,
      tableNumber: String(tableNumber).slice(0, 10),
      type,
      status: 'open',
      createdAt: serverTimestamp()
    })
  },

  watchOpen(hotelId, onChange, onError) {
    return onSnapshot(
      query(
        collection(db, 'serviceRequests'),
        where('hotelId', '==', hotelId),
        where('status', '==', 'open')
      ),
      (snap) =>
        onChange(
          snap.docs
            .map(withId)
            .sort((a, b) => (a.createdAt?.toMillis?.() || 0) - (b.createdAt?.toMillis?.() || 0))
        ),
      onError
    )
  },

  resolve(requestId) {
    return updateDoc(doc(db, 'serviceRequests', requestId), {
      status: 'resolved',
      resolvedAt: serverTimestamp()
    })
  }
}

// ---------- Feedback ----------
export const feedbackService = {
  /** Public. When tied to an order, doc id = order id so each order can be rated once. */
  submit({ hotelId, orderId, tableNumber, rating, comment }) {
    const data = {
      hotelId,
      orderId: orderId || '',
      tableNumber: String(tableNumber || '').slice(0, 10),
      rating: Math.min(5, Math.max(1, Math.round(Number(rating)))),
      comment: String(comment || '').trim().slice(0, 500),
      createdAt: serverTimestamp()
    }
    return orderId
      ? setDoc(doc(db, 'feedback', orderId), data)
      : addDoc(collection(db, 'feedback'), data)
  },

  async getRecent(hotelId, max = 100) {
    const snap = await getDocs(
      query(
        collection(db, 'feedback'),
        where('hotelId', '==', hotelId),
        orderBy('createdAt', 'desc'),
        limit(max)
      )
    )
    return snap.docs.map(withId)
  }
}

// ---------- Menu scan counter ----------
export const statsService = {
  /** Public: count one menu view per browser session. */
  async recordScan(hotelId) {
    const key = `s2s_scan_${hotelId}_${dayKey(new Date())}`
    if (sessionStorage.getItem(key)) return
    sessionStorage.setItem(key, '1')
    await setDoc(
      doc(db, 'hotelStats', hotelId, 'daily', dayKey(new Date())),
      { scans: increment(1) },
      { merge: true }
    )
  },

  async getDailyScans(hotelId, days) {
    const since = dayKey(daysAgo(days).toDate())
    const snap = await getDocs(
      query(collection(db, 'hotelStats', hotelId, 'daily'), where(documentId(), '>=', since))
    )
    return snap.docs.map(withId)
  }
}
