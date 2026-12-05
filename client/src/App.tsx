import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { ProtectedRoute } from './routes/ProtectedRoute';

// Public & Auth Pages
import { LandingPage } from './pages/public/LandingPage';
import { AboutPage } from './pages/public/AboutPage';
import { FeaturesPage } from './pages/public/FeaturesPage';
import { HowItWorksPage } from './pages/public/HowItWorksPage';
import { ContactPage } from './pages/public/ContactPage';
import { PrivacyPage } from './pages/public/PrivacyPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupPage } from './pages/auth/SignupPage';

// Onboarding & App Pages
import { OnboardingPage } from './pages/onboarding/OnboardingPage';
import { DashboardPage } from './pages/app/DashboardPage';
import { MySapnaPage } from './pages/app/MySapnaPage';
import { DigitalKhataPage } from './pages/app/DigitalKhataPage';
import { ReversePlannerPage } from './pages/app/ReversePlannerPage';
import { DreamSimulatorPage } from './pages/app/DreamSimulatorPage';
import { BuyerComparisonPage } from './pages/app/BuyerComparisonPage';
import { AiSaathiPage } from './pages/app/AiSaathiPage';
import { HarvestJourneyPage } from './pages/app/HarvestJourneyPage';
import { SettingsPage } from './pages/app/SettingsPage';

const ScrollToTop: React.FC = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);
  return null;
};

export function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Official Website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/features" element={<FeaturesPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
        </Route>

        {/* Auth Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />

        {/* Onboarding */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        {/* Private Farmer Application */}
        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="dreams" element={<MySapnaPage />} />
          <Route path="khata" element={<DigitalKhataPage />} />
          <Route path="planner" element={<ReversePlannerPage />} />
          <Route path="simulator" element={<DreamSimulatorPage />} />
          <Route path="buyers" element={<BuyerComparisonPage />} />
          <Route path="saathi" element={<AiSaathiPage />} />
          <Route path="journey" element={<HarvestJourneyPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>

        {/* 404 */}
        <Route element={<PublicLayout />}>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
