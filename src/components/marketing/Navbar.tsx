import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Menu, X } from 'lucide-react';
import { BrandLogo } from '../ui/BrandLogo';

const NAV_LINKS = [
  { label: 'Our Purpose', to: '/#purpose' },
  { label: 'Features', to: '/features' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'About', to: '/about' },
];

export const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, to: string) => {
    setMobileOpen(false);
    if (to.startsWith('/#')) {
      e.preventDefault();
      const id = to.slice(2);
      if (location.pathname !== '/') {
        navigate('/');
        setTimeout(() => {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }, 120);
      } else {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-ivory/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-[1320px] items-center justify-between px-5 sm:px-6 lg:px-16 xl:px-20">
        {/* Left: Brand */}
        <Link
          to="/"
          className="focus:outline-none focus-visible:ring-2 focus-visible:ring-forest rounded-md"
          aria-label="FasalSapna Home"
        >
          <BrandLogo variant="full" theme="dark" size="md" />
        </Link>

        {/* Centre: Editorial Navigation */}
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(e, item.to)}
                className={`text-[15px] font-medium transition-colors hover:text-charcoal ${
                  isActive ? 'text-charcoal font-semibold' : 'text-muted'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right: Actions */}
        <div className="hidden items-center gap-6 lg:flex">
          <Link
            to="/login"
            className="text-[15px] font-medium text-charcoal transition-colors hover:text-forest"
          >
            Log In
          </Link>
          <Link
            to="/signup"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-darkforest px-5 py-2.5 text-sm font-semibold text-ivory transition-colors hover:bg-forest"
          >
            <span>Get Started</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Right */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <Link
            to="/signup"
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md bg-darkforest px-3.5 py-2 text-xs font-semibold text-ivory"
          >
            <span>Get Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-md border border-border bg-white text-charcoal"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-ivory px-5 py-5 lg:hidden">
          <nav className="flex flex-col divide-y divide-border" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={(e) => handleNavClick(e, item.to)}
                className="flex min-h-[52px] items-center text-base font-medium text-charcoal hover:text-forest"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-4 mt-2 flex flex-col gap-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex min-h-[48px] items-center justify-center rounded-md border border-border bg-white text-sm font-semibold text-charcoal"
              >
                Log In
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};
