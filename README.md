# 🌱 Renewable Energy Recommendation System

An AI-powered full-stack web application that recommends the best renewable energy solution (Solar, Wind, or Hybrid) based on real-time environmental data and user inputs.

---

## 🚀 Quick Start

### Prerequisites
- Node.js v18+
- MongoDB (local or [MongoDB Atlas](https://mongodb.com/atlas) free tier)
- (Optional) OpenWeatherMap API key — free at [openweathermap.org](https://openweathermap.org/api)
- (Optional) Google Maps API key — [console.cloud.google.com](https://console.cloud.google.com)

---

### 1. Clone & Setup

```bash
cd "c:\Users\SUMIT\Desktop\AI Project\Sustainable energy"
```

### 2. Backend Setup

```bash
cd backend
npm install

# Copy the env template
copy .env.example .env
# Edit .env and fill in your keys (MongoDB URI, OpenWeatherMap key, JWT secret)
```

Edit `backend/.env`:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/renewable_energy
JWT_SECRET=change_this_to_a_long_random_string
OPENWEATHER_API_KEY=your_key_here   ← get free at openweathermap.org
```

```bash
# Start backend (dev mode with auto-reload)
npm run dev
```

Backend runs at: **http://localhost:5000**

---

### 3. Frontend Setup

```bash
cd ../frontend
npm install

# Copy the env template
copy .env.example .env
# Optionally add Google Maps API key
```

Edit `frontend/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_MAPS_API_KEY=your_key_here   ← optional, falls back to OpenStreetMap
```

```bash
# Start frontend (dev mode)
npm run dev
```

Frontend runs at: **http://localhost:3000**

---

## 📁 Project Structure

```
Sustainable energy/
├── backend/
│   ├── config/
│   │   └── db.js                  ← MongoDB connection
│   ├── controllers/
│   │   ├── recommendController.js ← Main pipeline orchestrator
│   │   └── authController.js      ← Register/Login/Profile
│   ├── middleware/
│   │   └── authMiddleware.js      ← JWT protection
│   ├── models/
│   │   ├── Query.js               ← Recommendation result schema
│   │   └── User.js                ← User account schema
│   ├── routes/
│   │   ├── recommend.js           ← POST /api/recommend
│   │   ├── history.js             ← GET/DELETE /api/history
│   │   └── auth.js                ← POST /api/auth/*
│   ├── services/
│   │   ├── weatherService.js      ← OpenWeatherMap (wind speed)
│   │   └── solarService.js        ← NASA POWER (solar irradiance)
│   ├── utils/
│   │   ├── recommendationEngine.js← Solar/Wind/Hybrid decision logic
│   │   └── costCalculator.js      ← ₹ cost, savings, payback formulas
│   ├── .env.example
│   ├── package.json
│   └── server.js                  ← Express entry point
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Navbar.jsx         ← Responsive navigation
    │   │   ├── ResultCard.jsx     ← Stat card widget
    │   │   ├── EnergyChart.jsx    ← Bar + Line Recharts
    │   │   └── MapView.jsx        ← Google / OpenStreetMap embed
    │   ├── context/
    │   │   └── AuthContext.jsx    ← Global auth state
    │   ├── pages/
    │   │   ├── Home.jsx           ← Landing + input form
    │   │   ├── Results.jsx        ← Recommendation dashboard
    │   │   ├── History.jsx        ← Past queries browser
    │   │   └── Auth.jsx           ← Login / Register
    │   ├── services/
    │   │   └── api.js             ← Axios API client
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css              ← Design system
    ├── .env.example
    ├── index.html
    ├── package.json
    └── vite.config.js
```

---

## 🔌 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/recommend` | Get recommendation (main endpoint) |
| `GET`  | `/api/history` | All past queries (paginated) |
| `GET`  | `/api/history/mine` | My queries (requires auth) |
| `GET`  | `/api/history/:id` | Single query by ID |
| `DELETE` | `/api/history/:id` | Delete a query (requires auth) |
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Login |
| `GET`  | `/api/auth/me` | My profile (requires auth) |
| `GET`  | `/api/health` | Server health check |

### Sample Request

```bash
curl -X POST http://localhost:5000/api/recommend \
  -H "Content-Type: application/json" \
  -d '{
    "city": "Mumbai",
    "monthlyConsumption": 300,
    "budget": 150000,
    "propertyType": "residential"
  }'
```

---

## 🧠 Recommendation Logic

| Condition | Recommendation |
|-----------|---------------|
| Solar ≥ 5.0 kWh/m²/day AND Wind ≥ 5.0 m/s | **Hybrid** |
| Solar ≥ 5.0 kWh/m²/day only | **Solar** |
| Wind ≥ 5.0 m/s only | **Wind** |
| Both moderate (Solar ≥ 3.5, Wind ≥ 3.0) | **Hybrid** |
| Only Solar moderate | **Solar** |
| Only Wind moderate | **Wind** |

---

## 💰 Cost Formulas

```
Monthly kWh bill   = monthlyConsumption × ₹7/unit

Required kW (Solar) = kWh / (solar_irradiance × 0.8 × 30 days)
Required kW (Wind)  = kWh / (wind_capacity_factor × 24 × 30 days)

Installation Cost   = requiredKW × cost_per_kW
  Solar: ₹50,000/kW
  Wind:  ₹70,000/kW
  Hybrid: weighted average

Monthly Savings    = bill × savings_percent (70–90%)
Payback Period     = installation_cost / yearly_savings
```

---

## ⚙️ API Keys

| Key | Required | Where to Get |
|-----|----------|-------------|
| `OPENWEATHER_API_KEY` | Optional (mock data used otherwise) | [openweathermap.org/api](https://openweathermap.org/api) |
| `VITE_GOOGLE_MAPS_API_KEY` | Optional (OpenStreetMap fallback) | [console.cloud.google.com](https://console.cloud.google.com) |
| `MONGODB_URI` | Required | [MongoDB Atlas](https://mongodb.com/atlas) or local |
| `JWT_SECRET` | Required | Any long random string |

> **Note:** NASA POWER API is completely free and requires no key.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| Routing | React Router v6 |
| Charts | Recharts |
| Styling | Vanilla CSS (dark green/teal theme) |
| HTTP Client | Axios |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| Solar Data | NASA POWER API (free) |
| Wind Data | OpenWeatherMap API |
| Maps | Google Maps / OpenStreetMap |
| Caching | node-cache (30 min weather, 1hr solar) |
