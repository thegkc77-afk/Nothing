import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore } from '../../store/useAppStore';
import familyFarmImg from '../../assets/images/family-farm.jpg';

export const AboutPage: React.FC = () => {
  const enterDemoMode = useAppStore((s) => s.enterDemoMode);
  const navigate = useNavigate();

  return (
    <div className="bg-ivory py-16 sm:py-24">
      <PageMeta
        title="About Us — FasalSapna"
        description="Learn about FasalSapna's mission to connect agricultural planning with personal livelihood goals for Indian farmers."
      />
      <div className="mx-auto max-w-[1320px] px-5 sm:px-6 lg:px-16 xl:px-20">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-forest">
          ABOUT FASALSAPNA
        </p>
        <h1 className="mt-4 max-w-4xl font-display text-[44px] leading-[1.04] tracking-[-0.02em] text-charcoal sm:text-[60px] lg:text-[72px]">
          Technology should understand the farmer, not just the farm.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
          FasalSapna is an agricultural livelihood planning platform built for small and marginal
          farmers—with a focus on farming families in Bihar, India.
        </p>

        <div className="mt-12 overflow-hidden rounded-xl border border-border">
          <img
            src={familyFarmImg}
            alt="Indian farming family standing beside their green agricultural field"
            className="h-72 w-full object-cover sm:h-[440px]"
          />
        </div>

        <div className="mt-16 grid grid-cols-1 gap-10 border-t border-border pt-12 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="font-display text-3xl text-charcoal">Why we built FasalSapna</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              Farmers do not grow crops only to earn money. They grow crops to educate their
              children, support their families, repay loans, and build a more secure future. Yet
              most tools only track crop yields or market rates without showing what remains after
              cultivation and household responsibilities.
            </p>
          </div>
          <div>
            <h2 className="font-display text-3xl text-charcoal">Our approach</h2>
            <p className="mt-4 text-base leading-relaxed text-muted">
              We treat farmers as knowledgeable, hardworking decision-makers who deserve clear,
              honest financial tools. Every calculation in FasalSapna is transparent, works offline
              on everyday smartphones, and keeps records private on the user&apos;s device in this
              frontend prototype.
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap gap-4">
          <Link
            to="/signup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-darkforest px-6 py-3 text-sm font-semibold text-ivory hover:bg-forest"
          >
            <span>Start My Harvest Plan</span>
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
