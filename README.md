# FasalSapna — Every Harvest Carries a Dream (हर फसल, एक सपना।)

**Category:** Agricultural Livelihood Planning  
**Target Audience:** Small and marginal farmers in Bihar, India  
**Phase:** Frontend Prototype (React + TypeScript + Vite + Tailwind CSS + PWA)

FasalSapna connects agricultural decisions—cultivation expenses, expected yield, selling price, and payment timing—directly with a farming family's personal aspirations such as children's education, home construction, and loan repayment.

---

## Implemented Experiences

### 1. Public-Facing Official Website
- **Landing Page (`/`)**: Editorial split-screen hero, trust & product principles, problem storytelling, solution flow (`Your Farm → Your Harvest → Your Income → Your Dream`), **interactive Dream Impact Simulator** right on the landing page, 6 alternating core feature previews, 3-step how-it-works timeline, illustrative Ram Prasad story, product showcase, offline PWA explanation, mission/vision/intended benefits, accessible FAQ accordion, and footer.
- **Additional Public Pages**: About Us (`/about`), Features (`/features`), How It Works (`/how-it-works`), Contact (`/contact`), Privacy Policy (`/privacy`), and custom 404 page.
- **Authentication Demonstration**: Split-screen Login (`/login`) and Sign Up (`/signup`) clearly labelled as frontend-only demonstration sessions with no password persistence or backend database.

### 2. Private Farmer Application
- **5-Step Farmer Onboarding (`/onboarding`)**: Farm profile, cultivation plan, financial responsibilities, selectable personal dream cards, and calculated summary with backward navigation.
- **Dashboard (`/app/dashboard`)**: Greeting, active crop/land/district/season context, **My Sapna** card (separating actual recorded savings from projected harvest contribution), financial overview, deadline mismatch alerts, quick actions, recent Digital Khata expenses, and deterministic planning insights.
- **My Sapna (`/app/dreams`)**: Create, edit, delete (with confirmation), set primary goal, record actual savings deposits, and archive completed goals (only marked complete based on actual recorded savings).
- **Digital Khata (`/app/khata`)**: Add, edit, delete expenses across 9 agricultural categories, search, category/date filters, Recharts expense breakdown chart, and responsive desktop table / mobile cards.
- **Reverse Crop Planner (`/app/planner`)**: Calculates required harvest revenue, required selling price per quintal, and required production from the farmer's goal and obligations.
- **Dream Impact Simulator (`/app/simulator`)**: Real-time what-if sliders and scenario presets (*Current Plan*, *Lower Market Price*, *Lower Crop Yield*, *Higher Cultivation Cost*, *Delayed Payment*) with side-by-side baseline comparison.
- **Compare Buyers (`/app/buyers`)**: Manual buyer offer entry calculating net selling income after transport/selling costs and checking payment dates against goal deadlines.
- **AI Saathi (`/app/saathi`)**: Chat interface with suggested questions, loading/error states, and clearly labelled deterministic calculated preview responses (ready to swap for a backend Gemini API endpoint).
- **Harvest Journey (`/app/journey`)**: Seasonal history log for actual harvest yield, sales, payments, and savings.
- **Settings & Profile (`/app/settings`)**: Edit farmer/farm details, export local records as JSON, reset demo data, clear personal data with confirmation, and logout.

---

## Demo Flow (No Registration Required)

1. Click **Explore Live Demo** on the landing page (or **Explore Demo** on Login).
2. Enters the pre-loaded illustrative **Ram Prasad (Patna, Bihar)** session:
   - **Land & Crop:** 2 acres, Wheat (25 quintals expected at ₹2,400/quintal)
   - **Digital Khata:** ₹18,000 actual expenses + ₹6,000 estimated remaining = ₹24,000 cultivation cost
   - **Household Expenses:** ₹5,000
   - **Goal:** Daughter's College Education — ₹30,000 target, ₹0 actual savings, deadline 15 May 2027
   - **Expected Payment Date:** 30 May 2027 (15-day deadline mismatch highlighted)
3. Demo data is stored separately from personal user records in `localStorage`.

---

## Project Architecture

```text
src/
├── assets/images/        # Local documentary-style agricultural photographs
├── components/
│   ├── ui/               # BrandLogo, OfflineBadge, ConfirmDialog, PageMeta
│   └── marketing/        # Navbar, Footer, LandingSimulator, LandingPreviews, FaqAccordion
├── data/                 # Illustrative demo dataset, Bihar districts, common crops
├── hooks/                # useCalculations, useOnlineStatus
├── layouts/              # PublicLayout, DashboardLayout (desktop sidebar + mobile bottom nav)
├── pages/
│   ├── public/           # LandingPage, AboutPage, FeaturesPage, HowItWorksPage, ContactPage, PrivacyPage, NotFoundPage
│   ├── auth/             # LoginPage, SignupPage
│   ├── onboarding/       # OnboardingPage
│   └── app/              # DashboardPage, MySapnaPage, DigitalKhataPage, ReversePlannerPage, DreamSimulatorPage, BuyerComparisonPage, AiSaathiPage, HarvestJourneyPage, SettingsPage
├── routes/               # ProtectedRoute
├── services/             # Replaceable mockAuthService & mockAiSaathiService
├── store/                # Zustand store with LocalStorage persistence
├── styles/               # Tailwind CSS entry & custom slider styles
├── tests/                # Vitest unit tests for financial calculation engine
└── utils/                # Pure TypeScript financial calculation engine (calculations.ts)
```

---

## Development & Verification

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Run unit tests for the financial calculation engine
npx vitest run

# Build production bundle (includes PWA service worker & manifest)
npm run build
```

---

## Pending Backend & AI Integration (Next Phase)

- Real user authentication and cloud database synchronisation.
- Backend Gemini API integration for `AiSaathiService` (no API keys are stored in the frontend).
- Optional regional mandi price reference feeds.
