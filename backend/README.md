# FasalSapna Backend API

Node.js + Express + MongoDB Atlas + Google Gemini (`@google/genai`) backend for FasalSapna.

## Environment Variables (`server/.env`)

See `server/.env.example`:

- `PORT` (default `5000`)
- `NODE_ENV` (`development` | `production` | `test`)
- `MONGODB_URI` (MongoDB Atlas connection string)
- `JWT_SECRET` (long random secret, min 16 chars)
- `JWT_EXPIRES_IN` (e.g. `1d`)
- `GEMINI_API_KEY` (Google Gemini API key)
- `GEMINI_MODEL` (e.g. `gemini-2.5-flash`)
- `CLIENT_URL` (allowed CORS origins, comma-separated, e.g. `http://localhost:5173`)

## Response Standard

Success:
```json
{ "success": true, "message": "...", "data": {} }
```

Error:
```json
{ "success": false, "message": "...", "code": "VALIDATION_ERROR" }
```

## Endpoints

### Health
- `GET /api/health` — Public. Returns server and MongoDB connectivity status.

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Public. `{ name, email | phone, password }`. Sets HTTP-only JWT cookie.
- `POST /api/auth/login` — Public. `{ identifier, password }`. Sets HTTP-only JWT cookie.
- `GET /api/auth/me` — Auth required. Returns user and farmer profile.
- `POST /api/auth/logout` — Clears auth cookie.
- `PATCH /api/auth/profile` — Auth required. Updates name/email/phone.
- `PATCH /api/auth/change-password` — Auth required. `{ currentPassword, newPassword }`.
- `DELETE /api/auth/account` — Auth required. Deletes user and all associated records.
- *Note: OTP verification is not configured in this release.*

### Farmer Onboarding & Seasons (`/api/farmers`, `/api/seasons`)
- `POST /api/farmers/profile` — Auth required. Upserts farmer profile (`bighaConversionFactor` required if `landUnit === 'bigha'`).
- `GET /api/farmers/profile` — Auth required.
- `PATCH /api/farmers/profile` — Auth required.
- `POST /api/farmers/onboarding/complete` — Auth required. Marks onboarding complete once profile & season exist.
- `POST /api/seasons`, `GET /api/seasons`, `GET /api/seasons/:id`, `PATCH /api/seasons/:id` — Auth required.

### Personal Goals (`/api/goals`)
- `POST /api/goals`, `GET /api/goals`, `GET /api/goals/:id`, `PATCH /api/goals/:id`, `DELETE /api/goals/:id` — Auth required.
- `POST /api/goals/:id/savings` — Auth required. Atomic savings increment with optional `clientMutationId`.
- `PATCH /api/goals/:id/archive` — Auth required.

### Digital Khata & Offline Sync (`/api/expenses`, `/api/sync/expenses`)
- `POST /api/expenses`, `GET /api/expenses`, `GET /api/expenses/:id`, `PATCH /api/expenses/:id`, `DELETE /api/expenses/:id` — Auth required.
- `GET /api/expenses/summary` — Auth required. MongoDB aggregation by category and month.
- `POST /api/sync/expenses` — Auth required. Idempotent batch sync using `clientMutationId`.

### Planning, Deadline Intelligence & Simulator (`/api/planner`, `/api/simulator`)
- `GET /api/planner/:seasonId` — Auth required. Deterministic reverse crop planning.
- `POST /api/planner/calculate` — Auth required. Ad-hoc deterministic plan calculation.
- `GET /api/planner/:seasonId/deadline` — Auth required. Calendar-day deadline mismatch analysis.
- `POST /api/simulator/calculate`, `POST /api/simulator/compare`, `POST /api/simulator/apply` — Auth required.

### Buyer Comparison, Harvest Journey & Dashboard
- `POST /api/buyers`, `GET /api/buyers`, `PATCH /api/buyers/:id`, `DELETE /api/buyers/:id`, `POST /api/buyers/compare`
- `POST /api/harvests`, `GET /api/harvests`, `PATCH /api/harvests/:id`, `DELETE /api/harvests/:id`
- `GET /api/dashboard` — Consolidated dashboard payload.

### AI Saathi (`/api/ai`)
- `POST /api/ai/generate-plan` — Generates structured JSON plan via Gemini (`source: "gemini"`), or falls back to deterministic guidance (`source: "calculation-engine"`).
- `POST /api/ai/chat` — Context-aware Q&A (`{ question, seasonId? }`).
- `GET /api/ai/latest-plan` — Returns latest cached AI plan.

## Render Deployment
- **Root Directory**: `server`
- **Build Command**: `npm ci`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`
