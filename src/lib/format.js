import { CURRENCY } from './constants'

const priceFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: CURRENCY,
  maximumFractionDigits: 2
})

/** @param {number} amount */
export const formatPrice = (amount) => priceFormatter.format(Number(amount) || 0)

/**
 * Firestore Timestamp | Date | null -> Date | null
 * @param {unknown} value
 * @returns {Date | null}
 */
export const toDate = (value) => {
  if (!value) return null
  if (value instanceof Date) return value
  if (typeof value.toDate === 'function') return value.toDate()
  return null
}

/** @param {Date} date @returns {string} YYYY-MM-DD in local time */
export const dayKey = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** @param {unknown} value */
export const formatTime = (value) => {
  const date = toDate(value)
  return date ? date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : ''
}

/** @param {unknown} value */
export const formatDateTime = (value) => {
  const date = toDate(value)
  return date ? date.toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : ''
}

/** Minutes elapsed since a timestamp. */
export const minutesSince = (value) => {
  const date = toDate(value)
  return date ? Math.max(0, Math.floor((Date.now() - date.getTime()) / 60000)) : 0
}

/** Effective selling price of a menu item, honouring an active offer. */
export const effectivePrice = (item) =>
  typeof item.offerPrice === 'number' && item.offerPrice > 0 && item.offerPrice < item.price
    ? item.offerPrice
    : item.price

/** @param {unknown} error */
export const errorMessage = (error) => {
  const code = error?.code || ''
  const messages = {
    'auth/invalid-credential': 'Incorrect email or password',
    'auth/wrong-password': 'Incorrect email or password',
    'auth/user-not-found': 'No account found with this email',
    'auth/email-already-in-use': 'An account with this email already exists',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/too-many-requests': 'Too many attempts. Try again in a few minutes',
    'auth/network-request-failed': 'Network error. Check your connection',
    'permission-denied': 'You do not have permission to do this'
  }
  return messages[code] || 'Something went wrong. Please try again'
}
