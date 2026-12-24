import { afterEach, describe, expect, test, vi } from 'vitest'
import {
  dayKey,
  effectivePrice,
  errorMessage,
  formatDateTime,
  formatPrice,
  formatTime,
  minutesSince,
  toDate
} from '../../src/lib/format'

describe('formatPrice', () => {
  test('formats rupees with Indian grouping', () => {
    expect(formatPrice(123456)).toBe('₹1,23,456.00')
  })

  test('treats invalid input as zero', () => {
    expect(formatPrice(undefined)).toBe('₹0.00')
    expect(formatPrice('abc')).toBe('₹0.00')
  })
})

describe('toDate', () => {
  test('accepts Date, Firestore Timestamp-like objects and empty values', () => {
    const d = new Date(2026, 0, 2)
    expect(toDate(d)).toBe(d)
    expect(toDate({ toDate: () => d })).toBe(d)
    expect(toDate(null)).toBeNull()
    expect(toDate('2026-01-02')).toBeNull()
  })
})

describe('dayKey', () => {
  test('zero-pads month and day in local time', () => {
    expect(dayKey(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(dayKey(new Date(2026, 11, 25))).toBe('2026-12-25')
  })
})

describe('formatTime / formatDateTime', () => {
  test('return empty strings for missing timestamps', () => {
    expect(formatTime(null)).toBe('')
    expect(formatDateTime(undefined)).toBe('')
  })

  test('format a real date', () => {
    const d = new Date(2026, 4, 1, 9, 5)
    expect(formatTime(d)).toMatch(/09:05/)
    expect(formatDateTime(d)).toMatch(/2026/)
  })
})

describe('minutesSince', () => {
  afterEach(() => vi.useRealTimers())

  test('counts whole minutes and never goes negative', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 0, 1, 12, 30, 30))
    expect(minutesSince(new Date(2026, 0, 1, 12, 0))).toBe(30)
    expect(minutesSince(new Date(2026, 0, 1, 13, 0))).toBe(0)
    expect(minutesSince(null)).toBe(0)
  })
})

describe('effectivePrice', () => {
  test('uses the offer price only when it is a real discount', () => {
    expect(effectivePrice({ price: 200, offerPrice: 150 })).toBe(150)
    expect(effectivePrice({ price: 200, offerPrice: null })).toBe(200)
    expect(effectivePrice({ price: 200, offerPrice: 0 })).toBe(200)
    expect(effectivePrice({ price: 200, offerPrice: 250 })).toBe(200)
  })
})

describe('errorMessage', () => {
  test('maps known Firebase codes to friendly text', () => {
    expect(errorMessage({ code: 'auth/invalid-credential' })).toBe('Incorrect email or password')
    expect(errorMessage({ code: 'permission-denied' })).toMatch(/permission/)
  })

  test('falls back to a generic message without leaking details', () => {
    expect(errorMessage(new Error('internal stack detail'))).toBe('Something went wrong. Please try again')
    expect(errorMessage(undefined)).toBe('Something went wrong. Please try again')
  })
})
