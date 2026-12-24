import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const ToastContext = createContext(null)

const TOAST_DURATION_MS = 3500
const TOAST_EXIT_MS = 250

export const useToast = () => {
  const context = useContext(ToastContext)
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider')
  }
  return context
}

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([])
  const nextId = useRef(0)

  // Marks the toast as leaving so it can animate out, then drops it.
  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.map((toast) => (toast.id === id ? { ...toast, leaving: true } : toast)))
    setTimeout(() => setToasts((prev) => prev.filter((toast) => toast.id !== id)), TOAST_EXIT_MS)
  }, [])

  const addToast = useCallback((message, type = 'info') => {
    nextId.current += 1
    const id = nextId.current
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => removeToast(id), TOAST_DURATION_MS)
  }, [removeToast])

  const value = useMemo(() => ({ addToast, removeToast }), [addToast, removeToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed inset-x-4 top-4 z-[60] ml-auto max-w-sm space-y-2 sm:left-auto sm:right-4" aria-live="polite">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`relative overflow-hidden rounded-xl px-4 py-3 text-sm font-medium text-cream shadow-lg ${toast.leaving ? 'animate-toast-out' : 'animate-toast-in'} ${
              toast.type === 'success' ? 'bg-leaf' :
              toast.type === 'error' ? 'bg-brand-700' :
              toast.type === 'warning' ? 'bg-amber-700' :
              'bg-ink'
            }`}
          >
            <div className="flex items-center justify-between">
              <span>{toast.message}</span>
              <button
                onClick={() => removeToast(toast.id)}
                className="ml-4 shrink-0 text-cream/80 hover:text-cream"
                aria-label="Dismiss"
              >
                ×
              </button>
            </div>
            <span aria-hidden="true" className="absolute bottom-0 left-0 h-0.5 w-full origin-left animate-countdown bg-cream/50" />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}
