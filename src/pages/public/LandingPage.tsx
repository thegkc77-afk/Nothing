import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Sprout,
  Compass,
  WifiOff,
  Sparkles,
  Check,
  MapPin,
  Target,
  FileSpreadsheet,
} from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { LandingSimulator } from '../../components/marketing/LandingSimulator';
import {
  RealDashboardFrame,
  FeatureShowcasePreview,
  OfflinePhoneFrame,
} from '../../components/marketing/LandingPreviews';
import { FaqAccordion } from '../../components/marketing/FaqAccordion';
import { useAppStore } from '../../store/useAppStore';
import heroPanoramicImg from '../../assets/images/hero-panoramic.jpg';
import familyFarmImg from '../../assets/images/family-farm.jpg';
import problemFieldImg from '../../assets/images/problem-field.jpg';

export const LandingPage: React.FC = () => {
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  const handleExploreDemo = () => {
    enterDemoMode();
    navigate('/app/dashboard');
  };

  return (
    <div className="bg-ivory text-charcoal">
      <PageMeta
        title="FasalSapna — Every Harvest Carries a Dream"
        description="FasalSapna helps Indian farmers understand harvest income, manage cultivation expenses, and plan for family goals."
      />

      {/* 5. HERO SECTION */}
      <section className="pt-12 pb-16 sm:pt-16 sm:pb-20 lg:pt-20 lg:pb-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
            A BETTER FUTURE BEGINS IN THE FIELD
          </p>

          <div className="mt-5 grid grid-cols-1 items-end gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-7">
              <h1 className="font-display text-[48px] leading-[1.02] tracking-[-0.02em] text-charcoal sm:text-[68px] lg:text-[86px]">
                Every harvest
                <br />
                carries a <em className="italic text-forest">dream.</em>
              </h1>
            </div>

            <div className="lg:col-span-5 lg:pb-2">
              <p className="text-base leading-relaxed text-muted sm:text-lg">
                Helping farmers make better agricultural decisions today, for the family and future
                they are working towards.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <Link
                  to="/signup"
                  className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-darkforest px-6 py-3 text-sm font-semibold text-ivory transition-colors hover:bg-forest"
                >
                  <span>Start Your Journey</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={handleExploreDemo}
                  className="inline-flex min-h-[48px] items-center rounded-md border border-border bg-white px-6 py-3 text-sm font-semibold text-charcoal transition-colors hover:border-charcoal"
                >
                  Explore the Product
                </button>
              </div>
            </div>
          </div>

          {/* Panoramic Documentary Photograph */}
          <div className="relative mt-10 overflow-hidden rounded-xl border border-border sm:mt-14">
            <img
              src={heroPanoramicImg}
              alt="Indian farmer looking across a sunlit wheat field in Bihar"
              className="h-[280px] w-full object-cover object-center sm:h-[380px] lg:h-[460px]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-darkforest/75 via-darkforest/15 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute bottom-6 left-6 right-6 sm:bottom-8 sm:left-8">
              <p className="font-display text-2xl leading-snug text-ivory sm:text-3xl">
                More than a harvest.
                <br />
                A future worth growing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. PRODUCT PRINCIPLES STRIP */}
      <section className="border-y border-border bg-ivory py-7">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-2 gap-y-5 gap-x-6 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-border">
            {[
              { icon: Sprout, label: 'Built for Indian farmers' },
              { icon: Compass, label: 'Personalised planning' },
              { icon: WifiOff, label: 'Offline-first tools' },
              { icon: Sparkles, label: 'Simple by design' },
            ].map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className={`flex items-center gap-3 ${
                    idx > 0 ? 'lg:pl-8' : ''
                  } ${idx < 3 ? 'lg:pr-8' : ''}`}
                >
                  <Icon className="h-4 w-4 shrink-0 text-forest" strokeWidth={1.75} />
                  <span className="text-sm font-medium text-charcoal">{item.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 7. PROBLEM SECTION — ASYMMETRIC EDITORIAL LAYOUT */}
      <section className="py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-xl border border-border">
                <img
                  src={familyFarmImg}
                  alt="Indian farming family standing together beside their green agricultural field"
                  className="h-[340px] w-full object-cover sm:h-[460px] lg:h-[520px]"
                />
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
                THE HUMAN SIDE OF FARMING
              </p>
              <h2 className="mt-4 font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-charcoal sm:text-[52px] lg:text-[60px]">
                A farmer grows
                <br />
                more than crops.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
                Every season carries responsibilities that extend beyond the field — education,
                household expenses, financial security and a better future. Yet knowing how much
                actually remains after cultivation costs and family obligations is rarely clear.
              </p>

              <ul className="mt-8 divide-y divide-border border-y border-border">
                {[
                  { num: '01', text: "Children's education" },
                  { num: '02', text: 'Family responsibilities' },
                  { num: '03', text: 'Financial security' },
                  { num: '04', text: 'A better tomorrow' },
                ].map((row) => (
                  <li key={row.num} className="flex items-baseline gap-5 py-4">
                    <span className="font-display text-xl text-olive">{row.num}</span>
                    <span className="text-base font-medium text-charcoal sm:text-lg">
                      — {row.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 8. PRODUCT INTRODUCTION */}
      <section className="border-t border-border bg-ivory py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
              INTRODUCING FASALSAPNA
            </p>
            <h2 className="mt-4 font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-charcoal sm:text-[52px] lg:text-[60px]">
              Your farm.
              <br />
              Your family. Your future.
            </h2>
            <p className="mt-5 text-base leading-relaxed text-muted sm:text-lg">
              FasalSapna brings crop planning, cultivation expense tracking, and personal family
              goals into one quiet, structured workspace.
            </p>
          </div>

          <div className="mt-12">
            <RealDashboardFrame />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
              <span>
                Highlighted above: Personal goal progress (actual vs. projected), expected harvest
                revenue, and remaining seasonal budget.
              </span>
              <button
                type="button"
                onClick={handleExploreDemo}
                className="font-semibold text-forest hover:underline"
              >
                Open live interactive workspace →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 9. INTERACTIVE DREAM SIMULATOR */}
      <section id="simulator" className="bg-darkforest py-16 text-ivory sm:py-24 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-limeaccent">
              INTERACTIVE SIMULATOR
            </p>
            <h2 className="mt-4 font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-ivory sm:text-[52px] lg:text-[60px]">
              What happens when
              <br />
              the harvest changes?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-ivory/75 sm:text-lg">
              Explore how a change in crop prices can affect a farmer&apos;s personal dream.
            </p>
          </div>

          <div className="mt-12">
            <LandingSimulator />
          </div>
        </div>
      </section>

      {/* 10. FEATURE SHOWCASE — ALTERNATING FULL-WIDTH SECTIONS */}
      <section className="divide-y divide-border">
        {[
          {
            num: '01',
            title: 'Plan around what matters.',
            desc: 'Link your seasonal harvest directly to a concrete family milestone—like school admission, home construction, or loan repayment—while keeping actual savings separate from projections.',
            benefits: [
              'Track target amounts and deadlines clearly',
              'Separate actual saved money from projected harvest income',
            ],
            preview: 'sapna' as const,
            bg: 'bg-ivory',
          },
          {
            num: '02',
            title: 'Know where every rupee goes.',
            desc: 'Record seeds, fertilisers, irrigation, labour, and machinery in Digital Khata. Every entry updates your remaining budget and projected profit automatically.',
            benefits: [
              'Simple category logging with search and filters',
              'Works offline and saves locally on your device',
            ],
            preview: 'khata' as const,
            bg: 'bg-white',
          },
          {
            num: '03',
            title: "Understand tomorrow's possibilities.",
            desc: 'Test lower market prices, reduced yields, higher expenses, or delayed buyer payments inside the Dream Impact Simulator before making commitments.',
            benefits: [
              'Compare original and simulated plans side by side',
              'Spot potential funding gaps before harvest arrives',
            ],
            preview: 'simulator' as const,
            bg: 'bg-ivory',
          },
          {
            num: '04',
            title: 'Make informed decisions.',
            desc: 'Use the Reverse Crop Planner to find the exact selling price per quintal your goal requires, and ask AI Saathi plain-language questions calculated from your numbers.',
            benefits: [
              'Spot payment timing mismatches against goal deadlines',
              'Compare buyer offers net of transport costs',
            ],
            preview: 'saathi' as const,
            bg: 'bg-white',
          },
        ].map((feat, idx) => (
          <div key={feat.num} className={`${feat.bg} py-16 sm:py-20 lg:py-24`}>
            <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
              <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
                <div className={`lg:col-span-5 ${idx % 2 === 1 ? 'lg:order-2' : ''}`}>
                  <span className="font-display text-2xl text-olive">Feature {feat.num}</span>
                  <h3 className="mt-3 font-display text-[36px] leading-[1.08] tracking-[-0.02em] text-charcoal sm:text-[46px]">
                    {feat.title}
                  </h3>
                  <p className="mt-4 text-base leading-relaxed text-muted">{feat.desc}</p>
                  <ul className="mt-6 space-y-2.5 text-sm text-charcoal">
                    {feat.benefits.map((b) => (
                      <li key={b} className="flex items-start gap-2.5">
                        <Check className="h-4 w-4 shrink-0 text-forest mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`lg:col-span-7 ${idx % 2 === 1 ? 'lg:order-1' : ''}`}>
                  <FeatureShowcasePreview type={feat.preview} />
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 11. HOW IT WORKS */}
      <section className="border-t border-border bg-ivory py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
              HOW IT WORKS
            </p>
            <h2 className="mt-4 font-display text-[40px] leading-[1.08] tracking-[-0.02em] text-charcoal sm:text-[52px]">
              Three steps from field to plan.
            </h2>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-10 border-t border-border pt-10 md:grid-cols-3 md:gap-12">
            {[
              {
                num: '01',
                icon: MapPin,
                title: 'Tell us about your farm.',
                desc: 'Enter your land size, crop, cultivation budget, and expected yield.',
              },
              {
                num: '02',
                icon: Target,
                title: 'Choose what matters to you.',
                desc: 'Set a personal family goal along with its target amount and deadline.',
              },
              {
                num: '03',
                icon: FileSpreadsheet,
                title: 'Create your harvest plan.',
                desc: 'See projected income, financial gaps, and payment timing risks clearly.',
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div key={step.num} className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-5xl text-forest">{step.num}</span>
                    <Icon className="h-5 w-5 text-olive" strokeWidth={1.75} />
                  </div>
                  <h3 className="text-lg font-bold text-charcoal">{step.title}</h3>
                  <p className="text-base leading-relaxed text-muted">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. OFFLINE-FIRST SECTION */}
      <section className="border-t border-border bg-white py-16 sm:py-20 lg:py-28">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <OfflinePhoneFrame />
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
                OFFLINE-FIRST PWA
              </p>
              <h2 className="mt-4 font-display text-[40px] leading-[1.06] tracking-[-0.02em] text-charcoal sm:text-[52px]">
                Built for the field,
                <br />
                not just the internet.
              </h2>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                FasalSapna caches its application shell locally and stores your farm records on
                your own device, so planning and expense entry keep working when mobile signal
                drops.
              </p>

              <ul className="mt-7 space-y-3 text-base text-charcoal">
                {[
                  'Saved farm records and goals remain accessible offline',
                  'Digital Khata expenses can be recorded without internet',
                  'All financial calculations run locally on your device',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <Check className="h-5 w-5 shrink-0 text-forest mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* OUR PURPOSE & FAQ (Preserved for navigation anchors) */}
      <section id="purpose" className="border-t border-border bg-ivory py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
                OUR PURPOSE
              </p>
              <h2 className="mt-4 font-display text-[38px] leading-[1.08] tracking-[-0.02em] text-charcoal sm:text-[48px]">
                Technology that respects the farmer.
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted">
                Our mission is to make personalised agricultural livelihood planning accessible to
                small and marginal farmers regardless of land size or connectivity.
              </p>
            </div>
            <div id="faq" className="lg:col-span-7">
              <FaqAccordion />
            </div>
          </div>
        </div>
      </section>

      {/* 13. FINAL CTA */}
      <section className="relative overflow-hidden bg-darkforest py-24 text-center text-ivory sm:py-32">
        <img
          src={problemFieldImg}
          alt="Golden wheat field at dusk"
          className="absolute inset-0 h-full w-full object-cover opacity-35"
        />
        <div className="absolute inset-0 bg-darkforest/60" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-3xl px-5 sm:px-6">
          <h2 className="font-display text-[44px] leading-[1.04] tracking-[-0.02em] text-ivory sm:text-[64px]">
            Let&apos;s grow a better future.
          </h2>
          <p className="mt-4 text-base text-ivory/85 sm:text-lg">
            Start planning your harvest around what matters most.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/signup"
              className="inline-flex min-h-[50px] items-center gap-2 rounded-md bg-limeaccent px-7 py-3 text-sm font-bold text-darkforest transition-colors hover:bg-harvest-light"
            >
              <span>Start My Harvest Plan</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
            <button
              type="button"
              onClick={handleExploreDemo}
              className="text-sm font-semibold text-ivory underline-offset-4 hover:underline min-h-[44px] px-4"
            >
              Explore Demo
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
