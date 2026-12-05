import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { mockAuthService } from '../../services/mockAuthService';
import authFarmImg from '../../assets/images/auth-farm.jpg';

export const LoginPage: React.FC = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const loginUserSession = useAppStore((s) => s.loginUserSession);
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const onboardingComplete = useAppStore((s) => s.userData.onboardingComplete);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!identifier.trim()) {
      setError('Please enter your name, phone number, or email to continue.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter a demonstration passcode (not stored).');
      return;
    }

    await mockAuthService.loginPrototype(identifier.trim());
    loginUserSession(identifier.trim());
    if (onboardingComplete) {
      navigate('/app/dashboard');
    } else {
      navigate('/onboarding');
    }
  };

  const handleDemo = async () => {
    await mockAuthService.loginDemo();
    enterDemoMode();
    navigate('/app/dashboard');
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-ivory lg:grid-cols-12">
      <PageMeta
        title="Log In — FasalSapna"
        description="Enter your FasalSapna local demonstration session or explore the live demo."
      />

      {/* Left Side: Full-height agricultural photography with dark gradient overlay */}
      <div className="relative hidden overflow-hidden bg-darkforest p-12 text-ivory lg:col-span-6 lg:flex lg:flex-col lg:justify-between xl:p-16">
        <img
          src={authFarmImg}
          alt="Early morning green and gold wheat field in rural India"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-darkforest/90 via-darkforest/50 to-darkforest/60"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/" aria-label="FasalSapna Home">
            <BrandLogo variant="full" theme="light" size="md" />
          </Link>
        </div>

        <div className="relative z-10 max-w-lg">
          <h1 className="font-display text-5xl leading-[1.04] tracking-[-0.02em] text-ivory xl:text-6xl">
            Your next harvest.
            <br />
            Your next chapter.
          </h1>
          <p className="mt-5 text-base leading-relaxed text-ivory/80">
            Review your Digital Khata, track personal family goals, and plan ahead with clarity.
          </p>
        </div>
      </div>

      {/* Right Side: Minimal Authentication Form (no floating card) */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-10 lg:hidden">
            <Link to="/">
              <BrandLogo variant="full" theme="dark" size="md" />
            </Link>
          </div>

          <h2 className="font-display text-4xl tracking-[-0.02em] text-charcoal">
            Welcome back
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Frontend demonstration session — no server authentication is connected, and passwords
            are not stored.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-5 border-l-2 border-status-error bg-white px-4 py-3 text-sm text-status-error"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-8 space-y-5" noValidate>
            <div>
              <label htmlFor="login-identifier" className="block text-sm font-medium text-charcoal">
                Email or phone
              </label>
              <input
                id="login-identifier"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 9876543210 or name@example.com"
                className="mt-2 w-full min-h-[50px] rounded-md border border-border bg-white px-4 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-charcoal">
                Passcode (demo only)
              </label>
              <div className="relative mt-2">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter any demo passcode"
                  className="w-full min-h-[50px] rounded-md border border-border bg-white px-4 pr-12 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide passcode' : 'Show passcode'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded text-muted hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="inline-flex items-center gap-2.5 text-sm text-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-border text-forest focus:ring-forest"
                />
                <span>Remember on this device</span>
              </label>
            </div>

            <button
              type="submit"
              className="w-full min-h-[50px] rounded-md bg-darkforest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest"
            >
              Log In
            </button>
          </form>

          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase tracking-wider text-muted">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={handleDemo}
            className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-md border border-border bg-white px-5 py-3 text-sm font-semibold text-charcoal transition-colors hover:border-charcoal"
          >
            <span>Explore Live Demo (Ram Prasad&apos;s Farm)</span>
            <ArrowRight className="h-4 w-4" />
          </button>

          <p className="mt-8 text-sm text-muted">
            New to FasalSapna?{' '}
            <Link to="/signup" className="font-semibold text-forest hover:underline">
              Create a local plan
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
