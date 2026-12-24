import { readFileSync } from 'node:fs'
import { initializeTestEnvironment } from '@firebase/rules-unit-testing'
import { doc, setDoc, Timestamp } from 'firebase/firestore'

export const PROJECT_ID = 'demo-scan2serves'

export const createEnv = () =>
  initializeTestEnvironment({
    projectId: PROJECT_ID,
    firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 },
    storage: { rules: readFileSync('storage.rules', 'utf8'), host: '127.0.0.1', port: 9199 }
  })

export const hotel = (overrides = {}) => ({
  hotelName: 'Spice Hub',
  ownerName: 'Ravi',
  email: 'owner@a.com',
  phone: '99',
  address: 'MG Road',
  description: '',
  hotelPhotos: [],
  profilePhotoUrl: '',
  frameStyle: 'royal',
  tableCount: 10,
  acceptingOrders: true,
  openingHours: '',
  qrCodeId: 'qrcodeaaaaaa',
  approvalStatus: 'approved',
  isActive: true,
  plan: 'free',
  createdAt: Timestamp.now(),
  ...overrides
})

/** Seed: admin1, approved hotelA, pending hotelP, approved-but-paused hotelC, order on hotelA. */
export const seed = (env) =>
  env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore()
    await setDoc(doc(db, 'admins/admin1'), { name: 'Admin' })
    await setDoc(doc(db, 'hotels/hotelA'), hotel({ userId: 'hotelA' }))
    await setDoc(doc(db, 'hotels/hotelP'), hotel({ userId: 'hotelP', approvalStatus: 'pending', qrCodeId: 'qrcodepppppp' }))
    await setDoc(doc(db, 'hotels/hotelC'), hotel({ userId: 'hotelC', acceptingOrders: false, qrCodeId: 'qrcodecccccc' }))
    await setDoc(doc(db, 'orders/order1'), {
      hotelId: 'hotelA', tableNumber: '1', items: [{ itemId: 'm', name: 'Tea', price: 20, quantity: 1 }],
      itemCount: 1, total: 20, status: 'new', customerName: '', note: '', createdAt: Timestamp.now()
    })
  })
