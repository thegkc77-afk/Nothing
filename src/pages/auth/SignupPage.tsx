import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import { mockAuthService } from '../../services/mockAuthService';
import authFarmImg from '../../assets/images/auth-farm.jpg';

export const SignupPage: React.FC = () => {
  const [preferredName, setPreferredName] = useState('');
  const [contact, setContact] = useState('');
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');

  const signupUserSession = useAppStore((s) => s.signupUserSession);
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!preferredName.trim()) {
      setError('Please enter your preferred name.');
      return;
    }
    if (!consent) {
      setError('Please confirm local device storage to use this frontend prototype.');
      return;
    }

    await mockAuthService.signupPrototype({
      name: preferredName.trim(),
      contact: contact.trim(),
      consentLocalStorage: consent,
    });
    signupUserSession(preferredName.trim(), contact.trim());
    navigate('/onboarding');
  };

  return (
    <div className="grid min-h-screen grid-cols-1 bg-ivory lg:grid-cols-12">
      <PageMeta
        title="Get Started — FasalSapna"
        description="Start your personal harvest plan on FasalSapna."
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
            Frontend demonstration — no password is collected or persisted, and your records stay on
            this device.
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
                Preferred name <span className="text-status-error">*</span>
              </label>
              <input
                id="signup-name"
                type="text"
                required
                value={preferredName}
                onChange={(e) => setPreferredName(e.target.value)}
                placeholder="e.g. Suresh Kumar"
                className="mt-2 w-full min-h-[50px] rounded-md border border-border bg-white px-4 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="signup-contact" className="block text-sm font-medium text-charcoal">
                Email or phone (optional)
              </label>
              <input
                id="signup-contact"
                type="text"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder="Optional contact"
                className="mt-2 w-full min-h-[50px] rounded-md border border-border bg-white px-4 text-base text-charcoal placeholder:text-muted/60 focus:border-forest focus:outline-none"
              />
            </div>

            <label className="flex items-start gap-3 pt-1 text-sm text-muted cursor-pointer">
              <input
                type="checkbox"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
                className="mt-1 h-4 w-4 rounded border-border text-forest focus:ring-forest"
              />
              <span>
                I understand this is a local frontend prototype and consent to storing my demo farm
                records in this browser.
              </span>
            </label>

            <button
              type="submit"
              className="flex w-full min-h-[50px] items-center justify-center gap-2 rounded-md bg-darkforest px-5 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest"
            >
              <span>Continue to Onboarding</span>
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
            Already have a local session?{' '}
            <Link to="/login" className="font-semibold text-forest hover:underline">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};
