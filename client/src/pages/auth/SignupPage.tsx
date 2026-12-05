import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { authService } from '../../services/authService';
import { ApiError } from '../../services/apiClient';
import authFarmImg from '../../assets/images/auth-farm.jpg';

export const SignupPage: React.FC = () => {
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [consent, setConsent] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const setAuthenticatedUser = useAppStore((s) => s.setAuthenticatedUser);
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your name.');
      return;
    }
    if (!identifier.trim()) {
      setError('Please enter an email address or phone number.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (!consent) {
      setError('Please accept data storage consent to create your account.');
      return;
    }

    const isEmail = identifier.includes('@');
    setLoading(true);
    try {
      const { user } = await authService.register({
        name: name.trim(),
        ...(isEmail ? { email: identifier.trim() } : { phone: identifier.trim() }),
        password,
      });
      setAuthenticatedUser(user);
      navigate('/onboarding');
    } catch (err) {
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError('Unable to create account right now. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-ivory lg:grid-cols-12">
      <PageMeta
        title="Get Started — FasalSapna"
        description="Create your FasalSapna farmer account and start your personal harvest plan."
      />

      {/* Left Side */}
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
            In five simple steps, connect your land, cultivation budget, and expected harvest with
            your family&apos;s personal goals.
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:col-span-6 lg:px-20 xl:px-24">
        <div className="mx-auto w-full max-w-[420px]">
          <div className="mb-10 lg:hidden">
            <Link to="/">
              <BrandLogo variant="full" theme="dark" size="md" />
            </Link>
          </div>

          <h2 className="font-display text-4xl tracking-[-0.02em] text-charcoal">
            Start your harvest plan
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Create your private account to save farm seasons, expenses, and family goals securely.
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
              <label htmlFor="signup-name" className="block text-sm font-medium text-charcoal">
                Full name <span className="text-status-error">*</span>
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Suresh Kumar"
                className="mt-2 w-full min-h-[50px] rounded-md border border-border bg-white px-4 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-contact" className="block text-sm font-medium text-charcoal">
                Email or phone number <span className="text-status-error">*</span>
              </label>
              <input
                id="signup-contact"
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g. 9876543210 or name@example.com"
                className="mt-2 w-full min-h-[50px] rounded-md border border-border bg-white px-4 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-password" className="block text-sm font-medium text-charcoal">
                Password <span className="text-status-error">*</span>
              </label>
              <div className="relative mt-2">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full min-h-[50px] rounded-md border border-border bg-white px-4 pr-12 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded text-muted hover:text-charcoal"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <label className="flex items-start gap-3 pt-1 text-sm text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-forest focus:ring-forest"
              />
              <span>
                I consent to storing my farm records securely and locally for offline access.
              </span>
            </label>

            <button
              type="submit"
              disabled={loading}
              className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-md bg-darkforest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest disabled:opacity-60"
            >
              <span>{loading ? 'Creating account...' : 'Continue to Onboarding'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          <div className="my-7 flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-xs font-medium uppercase tracking-wider text-muted">or</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <button
            type="button"
            onClick={() => {
              enterDemoMode();
              navigate('/app/dashboard');
            }}
            className="w-full min-h-[50px] rounded-md border border-border bg-white px-5 py-3 text-sm font-semibold text-charcoal transition-colors hover:border-charcoal"
          >
            Explore Ram Prasad&apos;s Demo Farm
          </button>

          <p className="mt-8 text-sm text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-forest hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
