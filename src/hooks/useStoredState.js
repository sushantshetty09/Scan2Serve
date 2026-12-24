import { useEffect, useState } from 'react'

/** useState persisted to localStorage (or sessionStorage) under `key`. */
export const useStoredState = (key, initial, storage = 'local') => {
  const store = storage === 'session' ? window.sessionStorage : window.localStorage
  const [value, setValue] = useState(() => {
    if (!key) return initial
    try {
      const raw = store.getItem(key)
      return raw ? JSON.parse(raw) : initial
    } catch {
      return initial
    }
  })

  useEffect(() => {
    if (!key) return
    try {
      store.setItem(key, JSON.stringify(value))
    } catch {
      // Storage full or disabled (private mode): keep working in memory.
    }
  }, [key, value, store])

  return [value, setValue]
}
