# Scan2Serves - QR Menu & Table Ordering Platform

A multi-restaurant SaaS built with React + Firebase. Customers scan a table QR code, browse the menu, order, call a waiter and leave feedback, all without an app or login. Restaurants get a live kitchen board, analytics and printable QR posters. The platform admin approves restaurants and manages plans.

## Features

### Customer (`/menu/:qrId?table=N`, no login)
- Mobile-first menu in the restaurant's chosen style (Royal / Modern / Botanical)
- Veg / non-veg marks, spice level, today's specials, offer prices, sold-out items
- Search, category chips, veg-only filter
- Cart and **table ordering** with cooking notes
- **Live order tracking** (Received → Preparing → Ready → Served)
- **Call waiter / request bill** buttons
- Star rating + comments after an order is served, or anytime from the Info tab

### Restaurant (`/hotel/register`, `/hotel/login`, `/hotel/dashboard`)
- **Live orders**: real-time kitchen board with a chime on new orders, waiting-time alerts, cancel/advance status
- **Table requests**: waiter calls and bill requests appear instantly
- **Menu**: CRUD, photos, offers, specials, one-click in/out of stock
- **Analytics**: revenue, orders, average order value, menu scans, scan-to-order conversion, best sellers, busiest hour, daily trend (7/30 days)
- **Feedback**: rating distribution and comments
- **Tables & QR**: table count, pause/resume ordering, general QR (PNG download), printable per-table QR posters
- Profile, logo, gallery (max 6 photos), opening hours, password reset

### Admin (`/admin/login`)
- Approve / reject / deactivate / reactivate restaurants
- Set plan (Free / Pro) per restaurant
- Platform stats: restaurants, pending, active, orders and reviews in the last 30 days

### Plans
`src/lib/constants.js` → `PLAN_LIMITS` (menu items, tables). Limits are enforced in the dashboard UI. Online billing is not built yet; the admin sets the plan manually.

## Tech stack
React 18 + Vite, Tailwind CSS, Firebase (Auth, Firestore, Storage, optional App Check), react-qr-code, lucide-react. Everything runs on the free Firebase Spark plan. No Cloud Functions are needed.

## Setup

1. **Install**
   ```bash
   npm install
   ```
2. **Create a Firebase project** at https://console.firebase.google.com
   - Authentication → enable **Email/Password**
   - Firestore Database → create (production mode)
   - Storage → create
   - Project settings → add a **Web app** and copy its config
3. **Configure env**
   ```bash
   cp .env.example .env   # then fill in the VITE_* values
   ```
4. **Deploy rules and indexes** (needs the Firebase CLI: `npm i -g firebase-tools`, then `firebase login` and `firebase use --add`)
   ```bash
   firebase deploy --only firestore:rules,firestore:indexes,storage
   ```
   The Storage rules check the `admins` collection in Firestore. Accept the cross-service permission prompt when you deploy.
5. **Create the admin account**
   - Authentication → Users → **Add user** (email + strong password)
   - Copy the user's **UID**
   - Firestore → create collection `admins` → document ID = that UID → any field, e.g. `{ name: "Owner" }`
   - Sign in at `/admin/login`
6. **Run**
   ```bash
   npm run dev
   ```

## Testing

```bash
npm test               # unit tests (lib + services, Firestore mocked)
npm run test:coverage  # same, with an 80% coverage gate
npm run test:rules     # Firestore + Storage security rules on the local emulator (needs Java 11+)
npm run test:all       # both
```

The rules tests run against a throwaway `demo-scan2serves` project and never touch your real Firebase. On Windows the emulator sometimes leaves a `java` process holding port 8080 after it exits. If the next run says "port taken", stop that process (`Get-NetTCPConnection -LocalPort 8080` shows its id).

## Going live checklist
- [ ] Set `VITE_PUBLIC_URL` to your real domain, **before** printing QR posters
- [ ] Turn on **App Check** with reCAPTCHA v3, set `VITE_RECAPTCHA_SITE_KEY`, then enforce App Check for Firestore and Storage in the console. Customers write orders without logging in, and App Check is what stops scripted spam.
- [ ] Add your domain under Authentication → Settings → **Authorized domains**
- [ ] Set a budget alert in Google Cloud billing
- [ ] Deploy: `npm run build`, then deploy `dist/` (Vercel and Netlify configs with security headers are included)

## Data model (Firestore)

| Collection | Doc id | Written by | Key fields |
|---|---|---|---|
| `admins` | admin uid | console only | – |
| `hotels` | owner uid | owner (profile), admin (status/plan) | `qrCodeId`, `approvalStatus`, `isActive`, `plan`, `tableCount`, `acceptingOrders`, `frameStyle` |
| `menuItems` | auto | owner | `hotelId`, `itemName`, `price`, `offerPrice`, `category`, `isVeg`, `spiceLevel`, `isSpecial`, `isAvailable` |
| `orders` | auto | customer (create), owner (status) | `hotelId`, `tableNumber`, `items[]`, `total`, `status` |
| `serviceRequests` | auto | customer (create), owner (resolve) | `hotelId`, `tableNumber`, `type`, `status` |
| `feedback` | order id or auto | customer | `hotelId`, `rating`, `comment` |
| `hotelStats/{hotelId}/daily/{YYYY-MM-DD}` | date | customer (+1 only) | `scans` |

`firestore.rules` enforces all of this. For example, owners cannot approve themselves, customers can only create `new` orders for approved restaurants that are taking orders, and scan counters can only go up by 1.

## Known limitations
- Item prices in an order come from the customer's browser. The rules check the shape and range of the order but not each price against the menu. Staff see every line on the kitchen board before serving. Verifying prices on the server needs a Cloud Function, which requires the Blaze plan.
- Payments and invoices are not built. Customers pay at the counter.

## Project structure
```
src/
├── components/        ErrorBoundary, PageLoader, ProtectedRoute, VegMark
├── contexts/          AuthContext, ToastContext
├── firebase/          config.js, services.js
├── hooks/             useLiveOrders, useStoredState
├── lib/               analytics, constants, format, urls
└── pages/
    ├── admin/         AdminLogin, AdminDashboard
    ├── customer/      CustomerMenu, CartSheet, MenuItemRow, OrderTracker, FeedbackForm, InfoPanel, frames
    └── hotel/         HotelRegister, HotelLogin, HotelDashboard, QrPosters, dashboard/*
```

## License
MIT
