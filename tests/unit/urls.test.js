import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import { menuUrl } from '../../src/lib/urls'

describe('menuUrl', () => {
  beforeEach(() => {
    vi.stubGlobal('window', { location: { origin: 'https://app.example.com' } })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  test('builds the general menu link from the current origin', () => {
    expect(menuUrl('abc123')).toBe('https://app.example.com/menu/abc123')
  })

  test('adds an encoded table parameter', () => {
    expect(menuUrl('abc123', 'A 1')).toBe('https://app.example.com/menu/abc123?table=A%201')
  })

  test('prefers VITE_PUBLIC_URL and strips a trailing slash', () => {
    vi.stubEnv('VITE_PUBLIC_URL', 'https://menu.myhotel.in/')
    expect(menuUrl('abc123', '4')).toBe('https://menu.myhotel.in/menu/abc123?table=4')
  })
})
