# Scan2Serves - Digital Menu Platform

A full-stack multi-hotel digital menu platform built with React + Firebase that provides QR-based menu access for customers.

## Features

### 🏨 Multi-Hotel Platform
- Multiple hotels can register and manage their digital menus
- Admin approval system for quality control
- Unique QR codes for each hotel

### 👥 Three User Dashboards

#### 1. Admin Dashboard
- **Route**: `/admin/login`
- **Credentials**: Username: `Sushant`, Password: `Shanku@09`
- View all hotels with status filtering (Pending, Approved, Rejected)
- Approve/Reject hotel registrations
- Deactivate hotels
- View detailed hotel information

#### 2. Hotel Dashboard
- **Routes**: `/hotel/register`, `/hotel/login`, `/hotel/dashboard`
- Complete hotel profile management
- Menu CRUD operations
- Gallery photo management (max 6 photos)
- Frame style selection (3 themes)
- QR code generation

#### 3. Customer Menu View
- **Route**: `/menu/:hotelQrId`
- No login required
- Mobile-first QR-friendly design
- Hotel information and menu display
- Search and category filtering

## Tech Stack

- **Frontend**: React.js + Vite
- **Styling**: Tailwind CSS
- **Backend**: Firebase
  - Authentication
  - Firestore Database
  - Storage
- **QR Code**: qrcode.react
- **Icons**: Lucide React

## Getting Started

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase project

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Scan2Serves
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Setup**
   - Create a new Firebase project at [Firebase Console](https://console.firebase.google.com/)
   - Enable Authentication (Email/Password)
   - Create Firestore Database
   - Set up Storage
   - Get your Firebase configuration

4. **Configure Firebase**
   - Update `src/firebase/config.js` with your Firebase credentials:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   }
   ```

5. **Deploy Firebase Rules**
   - Copy contents of `firestore.rules` to your Firestore rules
   - Copy contents of `storage.rules` to your Storage rules

6. **Create Admin Account**
   - Create an admin document in Firestore:
   ```javascript
   // In admins collection
   {
     username: "Sushant",
     profilePhotoUrl: "",
     createdAt: timestamp
   }
   ```

7. **Start Development Server**
   ```bash
   npm run dev
   ```

## Project Structure

```
src/
├── components/
│   └── ProtectedRoute.jsx
├── contexts/
│   ├── AuthContext.jsx
│   └── ToastContext.jsx
├── firebase/
│   ├── config.js
│   └── services.js
├── pages/
│   ├── admin/
│   │   ├── AdminLogin.jsx
│   │   └── AdminDashboard.jsx
│   ├── hotel/
│   │   ├── HotelRegister.jsx
│   │   ├── HotelLogin.jsx
│   │   └── HotelDashboard.jsx
│   ├── customer/
│   │   └── CustomerMenu.jsx
│   └── LandingPage.jsx
├── App.jsx
├── main.jsx
└── index.css
```

## Database Structure

### Hotels Collection
```javascript
{
  hotelId: string,
  hotelName: string,
  ownerName: string,
  email: string,
  phone: string,
  address: string,
  description: string,
  hotelPhotos: array (max 6),
  profilePhotoUrl: string,
  approvalStatus: "pending" | "approved" | "rejected",
  isActive: boolean,
  frameStyle: "royal" | "modern" | "botanical",
  qrCodeId: string,
  userId: string,
  createdAt: timestamp,
  approvedAt: timestamp
}
```

### Menu Items Collection
```javascript
{
  itemId: string,
  hotelId: string,
  itemName: string,
  description: string,
  price: number,
  category: string,
  itemPhotoUrl: string,
  isAvailable: boolean,
  createdAt: timestamp
}
```

### Admins Collection
```javascript
{
  username: string,
  profilePhotoUrl: string,
  createdAt: timestamp
}
```

## Frame Styles

1. **Royal Palace**: Dark wood background with gold ornamental borders
2. **Modern Luxe**: Navy gradient with neon geometric corners
3. **Botanical Garden**: Soft mint watercolor with floral decorations

## Deployment

### Frontend (Vercel/Netlify)
1. Build the project:
   ```bash
   npm run build
   ```
2. Deploy the `dist` folder to Vercel or Netlify

### Firebase
1. Deploy Firestore rules:
   ```bash
   firebase deploy --only firestore:rules
   ```
2. Deploy Storage rules:
   ```bash
   firebase deploy --only storage
   ```

## Security Features

- Protected routes for admin and hotel dashboards
- Firestore security rules for data access control
- Storage rules for file upload restrictions
- Hotel approval system
- Maximum photo upload limits (6 photos per hotel)

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
