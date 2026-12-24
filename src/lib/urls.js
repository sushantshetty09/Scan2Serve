const baseUrl = () => (import.meta.env.VITE_PUBLIC_URL || window.location.origin).replace(/\/$/, '')

/** Public customer menu URL; with a table number, orders are tagged to that table. */
export const menuUrl = (qrCodeId, table) =>
  `${baseUrl()}/menu/${qrCodeId}${table ? `?table=${encodeURIComponent(table)}` : ''}`
