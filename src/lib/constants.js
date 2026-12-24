export const CURRENCY = import.meta.env.VITE_CURRENCY || 'INR'

export const MAX_GALLERY_PHOTOS = 6
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024
export const MAX_ORDER_LINES = 50
export const SERVICE_REQUEST_COOLDOWN_MS = 60 * 1000

// Billing is not wired yet; limits are enforced in the UI so plans can be sold later.
export const PLAN_LIMITS = {
  free: { maxMenuItems: 100, maxTables: 20, label: 'Free' },
  pro: { maxMenuItems: 1000, maxTables: 200, label: 'Pro' }
}

export const MENU_CATEGORIES = [
  'Starters',
  'Soups',
  'Salads',
  'Main Course',
  'Breads',
  'Rice & Biryani',
  'Chinese',
  'Snacks',
  'Desserts',
  'Beverages'
]

export const SPICE_LEVELS = ['Not spicy', 'Mild', 'Medium', 'Hot']

export const ORDER_STATUS = {
  new: { label: 'New', color: 'bg-saffron/20 text-amber-900', dot: 'bg-saffron' },
  preparing: { label: 'Preparing', color: 'bg-gray-200 text-ink', dot: 'bg-ink' },
  ready: { label: 'Ready', color: 'bg-brand-100 text-brand-800', dot: 'bg-brand-600' },
  served: { label: 'Served', color: 'bg-leaf/15 text-leaf', dot: 'bg-leaf' },
  cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' }
}

export const ACTIVE_ORDER_STATUSES = ['new', 'preparing', 'ready']

export const NEXT_ORDER_STATUS = {
  new: 'preparing',
  preparing: 'ready',
  ready: 'served'
}

export const SERVICE_REQUEST_TYPES = {
  waiter: 'Call waiter',
  bill: 'Request bill',
  water: 'Need water'
}

export const FRAME_STYLES = ['royal', 'modern', 'botanical']
