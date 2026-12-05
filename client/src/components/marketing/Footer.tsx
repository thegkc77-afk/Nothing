import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BrandLogo } from '../ui/BrandLogo';
import { useAppStore } from '../../store/useAppStore';

export const Footer: React.FC = () => {
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  const handleExploreDemo = () => {
    enterDemoMode();
    navigate('/app/dashboard');
  };

  return (
    <footer className="bg-darkforest text-ivory">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-6 lg:px-16 lg:py-24 xl:px-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand + Mission */}
          <div className="lg:col-span-5">
            <BrandLogo variant="full" theme="light" size="lg" />
            <p className="mt-5 max-w-sm text-base leading-relaxed text-ivory/75">
              Making personalised agricultural livelihood planning accessible to farmers—connecting
              every harvest with the family dreams it supports.
            </p>
          </div>

          {/* Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-limeaccent">
                Product
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ivory/80">
                <li>
                  <Link to="/features" className="hover:text-white transition-colors">
                    Features
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-white transition-colors">
                    How It Works
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleExploreDemo}
                    className="text-left hover:text-white transition-colors"
                  >
                    Explore Demo
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-limeaccent">
                Company
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ivory/80">
                <li>
                  <Link to="/about" className="hover:text-white transition-colors">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link to="/#purpose" className="hover:text-white transition-colors">
                    Our Purpose
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-limeaccent">
                Resources
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-ivory/80">
                <li>
                  <Link to="/#faq" className="hover:text-white transition-colors">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="hover:text-white transition-colors">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/how-it-works" className="hover:text-white transition-colors">
                    Guide
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-4 border-t border-ivory/15 pt-8 text-xs text-ivory/60 sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} FasalSapna. Every Harvest Carries a Dream.</p>
          <p>Built for Indian farmers • Frontend Prototype</p>
        </div>
      </div>
    </footer>
  );
};
