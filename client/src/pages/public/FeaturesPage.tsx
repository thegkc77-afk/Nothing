import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { FeatureShowcasePreview } from '../../components/marketing/LandingPreviews';

const FEATURES = [
  {
    num: '01',
    key: 'sapna' as const,
    title: 'Plan around what matters.',
    desc: 'Set meaningful family goals like children’s education, home construction, or loan repayment. Keep actual recorded savings separate from projected harvest contributions.',
  },
  {
    num: '02',
    key: 'khata' as const,
    title: 'Know where every rupee goes.',
    desc: 'Record seeds, fertilisers, irrigation, labour, machinery, and transport costs with category filters, search, and instant budget updates.',
  },
  {
    num: '03',
    key: 'simulator' as const,
    title: "Understand tomorrow's possibilities.",
    desc: 'Safely test lower selling prices, yield drops, higher expenses, or delayed payments against your baseline plan before applying any changes.',
  },
  {
    num: '04',
    key: 'saathi' as const,
    title: 'Make informed decisions.',
    desc: 'Calculate the required selling price per quintal with the Reverse Crop Planner, compare buyer payment deadlines, and ask AI Saathi plain-language questions.',
  },
];

export const FeaturesPage: React.FC = () => {
  return (
    <div className="bg-ivory py-16 sm:py-24">
      <PageMeta
        title="Features — FasalSapna"
        description="Explore My Sapna, Digital Khata, Reverse Crop Planner, Dream Impact Simulator, and offline-first planning."
      />
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
            PRODUCT CAPABILITIES
          </p>
          <h1 className="mt-4 font-display text-[44px] leading-[1.04] tracking-[-0.02em] text-charcoal sm:text-[60px]">
            Tools designed for clarity, not complexity.
          </h1>
          <p className="mt-4 text-lg text-muted">
            Every tool in FasalSapna shares one transparent calculation engine and works offline on
            your device.
          </p>
        </div>

        <div className="mt-16 divide-y divide-border border-t border-border">
          {FEATURES.map((f, i) => (
            <div
              key={f.key}
              className="grid grid-cols-1 items-center gap-12 py-14 lg:grid-cols-12 lg:gap-16"
            >
              <div className={`lg:col-span-5 ${i % 2 === 1 ? 'lg:order-2' : ''}`}>
                <span className="font-display text-2xl text-olive">Feature {f.num}</span>
                <h2 className="mt-2 font-display text-4xl text-charcoal">{f.title}</h2>
                <p className="mt-4 text-base leading-relaxed text-muted">{f.desc}</p>
              </div>
              <div className={`lg:col-span-7 ${i % 2 === 1 ? 'lg:order-1' : ''}`}>
                <FeatureShowcasePreview type={f.key} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            to="/signup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-darkforest px-7 py-3 text-sm font-semibold text-ivory hover:bg-forest"
          >
            <span>Start My Harvest Plan</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
