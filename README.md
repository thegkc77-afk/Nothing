# FasalSapna — Every Harvest Carries a Dream (हर फसल, एक सपना।)

**Category:** Agricultural Livelihood Planning  
**Target Audience:** Small and marginal farmers in Bihar, India  
**Architecture:** Full-Stack Web Application (React + TypeScript + Vite PWA + Node.js/Express + MongoDB Atlas + Google Gemini AI)

FasalSapna connects agricultural decisions—cultivation expenses, expected yield, selling price, and payment timing—directly with a farming family's personal aspirations such as children's education, home construction, and loan repayment.

---

## Core Innovations

1. **Reverse Crop Planning**: Works backwards from personal family goals and household obligations to calculate required harvest revenue and required selling price per quintal.
2. **Dream Impact Simulator**: Non-destructive "what-if" scenario analysis comparing baseline and simulated crop prices, yields, costs, and payment dates.
3. **Dream Deadline Intelligence**: Calendar-day analysis comparing expected buyer payment dates against personal goal deadlines to surface pre-deadline funding gaps.
4. **Personalised AI Saathi**: Context-aware Google Gemini (`@google/genai`) assistant grounded in deterministic backend calculations, with automatic fallback to the calculation engine (`source: "calculation-engine"`) when Gemini is unavailable.

---

## Project Structure

```text
├── client/               # React + TypeScript + Tailwind + Vite PWA Frontend
│   ├── src/
│   │   ├── services/     # apiClient, authService, farmerService, goalService, expenseService,
│   │   │                 # plannerService, simulatorService, buyerService, aiService, offlineSyncService (IndexedDB)
│   │   ├── store/        # Zustand store (Demo Mode isolated from authenticated userData)
│   │   ├── pages/        # Public website, Auth (Login/Signup), 5-Step Onboarding, Farmer Dashboard App
│   │   └── utils/        # Deterministic financial calculation engine
│   └── public/
└── backend/              # Node.js + Express + Mongoose + Gemini ES Module Backend
    ├── config/           # env validation & MongoDB Atlas connection
    ├── models/           # User, FarmerProfile, FarmSeason, Goal, Expense, BuyerOffer, HarvestRecord, AIPlan
    ├── controllers/      # Route handlers
    ├── routes/           # /api/health, /api/auth, /api/farmers, /api/seasons, /api/goals,
    │                     # /api/expenses, /api/sync/expenses, /api/planner, /api/simulator,
    │                     # /api/buyers, /api/ai, /api/harvests, /api/dashboard
    ├── services/         # planningService, deadlineService, dashboardService, geminiService
    ├── middleware/       # JWT HTTP-only cookie auth, Zod validation, rate limiters, error handler
    ├── docs/             # Postman collection & environment template
    └── tests/            # Unit & MongoDB-backed Supertest API integration tests
```

---

## Environment Variables

### Backend (`backend/.env`)
Copy `backend/.env.example` to `backend/.env`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=your_mongodb_atlas_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
CLIENT_URL=http://localhost:5173
```

### Frontend (`client/.env`)
Copy `client/.env.example` to `client/.env`:
```env
VITE_API_BASE_URL=http://localhost:5000/api
```
*(In local development, Vite also proxies `/api` to `http://localhost:5000` for same-origin HTTP-only cookies.)*

---

## Local Development & Testing

```bash
# 1. Start Backend
cd backend
npm install
npm test        # Runs unit + Supertest/MongoMemoryServer integration tests
npm run dev     # Starts Express API on http://localhost:5000

# 2. Start Frontend
cd ../client
npm install
npx vitest run  # Runs frontend calculation engine tests
npm run dev     # Starts Vite on http://localhost:5173
npm run build   # Builds production bundle + PWA service worker
```

---

## Deployment

- **Backend (Render)**: Configured via `render.yaml` (`rootDir: backend`, `buildCommand: npm ci`, `startCommand: npm start`, `healthCheckPath: /api/health`).
- **Frontend (Vercel)**: Set Root Directory to `client`, Build Command to `npm run build`, Output Directory to `dist`, and `VITE_API_BASE_URL` pointing to your Render backend `/api` URL (with `CLIENT_URL` on Render set to your Vercel origin).
