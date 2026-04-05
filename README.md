# Quick-Zip — Zipped to your door in minutes

⚡ **Quick-Zip** is a high-performance, Blink-style instant grocery delivery platform built with the modern stack.

## 🚀 Built With
- **Frontend**: React 18, Vite, Tailwind CSS v3, React Query, Socket.io-client, Leaflet.js
- **Backend**: Node.js, Express, Socket.io, JWT, Prisma ORM
- **Database**: PostgreSQL
- **Design**: Clash Display & Satoshi fonts, Premium Dark Aesthetic

---

## 🛠️ Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- PostgreSQL database

### 2. Installation
```powershell
# Install root dependencies
npm install

# Install client dependencies
cd client
npm install

# Install server dependencies
cd ../server
npm install
```

### 3. Environment Config
Rename `.env.example` to `.env` in the `server` directory and fill in your details:
```
DATABASE_URL=postgresql://USER:PASS@localhost:5432/quickzip
JWT_SECRET=your_secret
```

### 4. Database Setup
```powershell
cd server
npx prisma db push
npx prisma db seed
```

### 5. Start Development
From the root directory:
```powershell
npm run dev
```
- Customer App: `http://localhost:5173`
- Rider App: Integrated in the same build, role-switched on login.

---

## ⚡ Key Features
- **Instant Radius Check**: Haversine enforcement on both FE/BE for 10km dark store range.
- **Rider Assignment**: 30-second logic with auto-assignment to nearest online riders.
- **Real-Time Tracking**: Live Leaflet map with rider location streaming via WebSockets.
- **Premium Design**: Dark mode aesthetic with electric yellow branding and sleek animations.
- **Dual Apps**: Unified repository for both Customer and Rider flows.
