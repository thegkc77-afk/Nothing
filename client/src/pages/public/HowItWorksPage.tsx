import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';

export const HowItWorksPage: React.FC = () => {
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  return (
    <div className="bg-ivory py-16 sm:py-24">
      <PageMeta
        title="How It Works — FasalSapna"
        description="Three simple steps to connect your farm plan with your family goals."
      />
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
          HOW IT WORKS
        </p>
        <h1 className="mt-4 max-w-3xl font-display text-[44px] leading-[1.04] tracking-[-0.02em] text-charcoal sm:text-[60px]">
          Three steps from field to plan.
        </h1>
        <p className="mt-4 max-w-2xl text-lg text-muted">
          No complex spreadsheets. FasalSapna guides you from farm details to a clear livelihood
          plan in minutes.
        </p>

        <div className="mt-14 grid grid-cols-1 gap-10 border-y border-border py-12 md:grid-cols-3 md:gap-12">
          {[
            {
              step: '01',
              title: 'Tell us about your farm.',
              detail:
                'Enter your district, land size, crop, available cultivation budget, expected yield, expected selling price, and expected payment date.',
            },
            {
              step: '02',
              title: 'Choose what matters to you.',
              detail:
                'Select a personal goal—such as children’s education, building a home, or repaying a loan—and set the target amount and deadline.',
            },
            {
              step: '03',
              title: 'Create your harvest plan.',
              detail:
                'See your projected revenue, farm profit, available income, any funding gap, and whether your expected payment arrives before your goal deadline.',
            },
          ].map((item) => (
            <div key={item.step} className="space-y-3">
              <span className="font-display text-5xl text-forest">{item.step}</span>
              <h2 className="text-xl font-bold text-charcoal">{item.title}</h2>
              <p className="text-base leading-relaxed text-muted">{item.detail}</p>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-wrap gap-4">
          <Link
            to="/signup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-darkforest px-6 py-3 text-sm font-semibold text-ivory hover:bg-forest"
          >
            <span>Begin Onboarding</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => {
              enterDemoMode();
              navigate('/app/dashboard');
            }}
            className="inline-flex min-h-[48px] items-center rounded-md border border-border bg-white px-6 py-3 text-sm font-semibold text-charcoal hover:border-charcoal"
          >
            Explore Live Demo
          </button>
        </div>
      </div>
    </div>
  );
};
