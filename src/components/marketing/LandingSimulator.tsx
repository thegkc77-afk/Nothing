import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { calculateHarvestPlan, formatINR } from '../../utils/calculations';

export const LandingSimulator: React.FC = () => {
  const [sellingPrice, setSellingPrice] = useState<number>(2400);

  const result = calculateHarvestPlan({
    landArea: 2,
    expectedYieldPerAcre: 12.5, // 25 quintals
    expectedSellingPrice: sellingPrice,
    actualExpenses: 24000,
    estimatedRemainingExpenses: 0,
    householdExpenses: 5000,
    loanRepayments: 0,
    emergencyReserve: 0,
    targetAmount: 30000,
    actualSavings: 0,
  });

  const handlePriceInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    if (Number.isNaN(val)) {
      setSellingPrice(0);
    } else {
      setSellingPrice(Math.max(0, Math.min(5000, val)));
    }
  };

  return (
    <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16 items-start">
      {/* Left Side: Crop Info + Interactive Price Controls */}
      <div className="lg:col-span-5 space-y-8">
        <div className="grid grid-cols-3 gap-4 border-y border-ivory/15 py-5 text-sm">
          <div>
            <span className="block text-xs text-ivory/60">Crop</span>
            <span className="mt-1 block font-semibold text-ivory">Wheat (Rabi)</span>
          </div>
          <div>
            <span className="block text-xs text-ivory/60">Land Size</span>
            <span className="mt-1 block font-semibold text-ivory">2 acres</span>
          </div>
          <div>
            <span className="block text-xs text-ivory/60">Expected Yield</span>
            <span className="mt-1 block font-semibold text-ivory">25 quintals</span>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label
              htmlFor="landing-price-input"
              className="text-sm font-medium text-ivory/90"
            >
              Expected selling price (per quintal)
            </label>
            <div className="flex items-center rounded-md border border-ivory/25 bg-white/5 px-3 py-1.5">
              <span className="mr-1 text-sm font-semibold text-limeaccent">₹</span>
              <input
                id="landing-price-input"
                type="number"
                min={1000}
                max={4000}
                step={50}
                value={sellingPrice}
                onChange={handlePriceInput}
                className="w-20 bg-transparent text-right text-base font-bold text-ivory focus:outline-none"
              />
            </div>
          </div>

          <input
            type="range"
            min={1400}
            max={3200}
            step={50}
            value={Math.min(3200, Math.max(1400, sellingPrice))}
            onChange={(e) => setSellingPrice(Number(e.target.value))}
            aria-label="Expected selling price per quintal slider"
            className="fs-slider-dark w-full"
          />

          <div className="flex items-center justify-between text-xs text-ivory/55">
            <span>₹1,400 / qtl</span>
            <span>₹2,400 / qtl</span>
            <span>₹3,200 / qtl</span>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setSellingPrice(2400)}
              className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sellingPrice === 2400
                  ? 'border-limeaccent bg-limeaccent text-darkforest'
                  : 'border-ivory/25 text-ivory/85 hover:border-ivory/50'
              }`}
            >
              ₹2,400 / qtl (Baseline)
            </button>
            <button
              type="button"
              onClick={() => setSellingPrice(2000)}
              className={`min-h-[40px] rounded-md border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                sellingPrice === 2000
                  ? 'border-limeaccent bg-limeaccent text-darkforest'
                  : 'border-ivory/25 text-ivory/85 hover:border-ivory/50'
              }`}
            >
              ₹2,000 / qtl (Lower Price)
            </button>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-ivory/60">
          Illustrative wheat scenario (Patna, Bihar): ₹24,000 cultivation expenses and ₹5,000
          household obligations. Example data only—not live market prices.
        </p>
      </div>

      {/* Right Side: Real-Time Calculated Impact */}
      <div className="lg:col-span-7 rounded-xl border border-ivory/15 bg-white/[0.04] p-6 sm:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-ivory/15 pb-6">
          <div>
            <span className="text-xs font-medium uppercase tracking-[0.12em] text-ivory/65">
              Expected Harvest Revenue
            </span>
            <p className="mt-1.5 text-4xl font-bold tracking-tight text-ivory sm:text-5xl">
              {formatINR(result.expectedRevenue)}
            </p>
          </div>
          <div className="text-left sm:text-right">
            <span className="text-xs text-ivory/65 block">Expected Farm Profit</span>
            <span className="mt-1 block text-xl font-semibold text-limeaccent">
              {formatINR(result.expectedProfit)}
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-3">
          <div>
            <span className="text-xs text-ivory/65 block">Available Income</span>
            <span className="mt-1 block text-2xl font-bold text-ivory">
              {formatINR(result.availableForGoal)}
            </span>
            <span className="mt-0.5 block text-xs text-ivory/55">After ₹5,000 household</span>
          </div>
          <div>
            <span className="text-xs text-ivory/65 block">Education Goal</span>
            <span className="mt-1 block text-2xl font-bold text-ivory">₹30,000</span>
            <span className="mt-0.5 block text-xs text-ivory/55">Target amount</span>
          </div>
          <div>
            <span className="text-xs text-ivory/65 block">Funding Gap</span>
            <span
              className={`mt-1 block text-2xl font-bold ${
                result.fundingGap > 0 ? 'text-limeaccent' : 'text-ivory'
              }`}
            >
              {formatINR(result.fundingGap)}
            </span>
            <span className="mt-0.5 block text-xs text-ivory/55">
              {result.projectedCoveragePercent}% projected coverage
            </span>
          </div>
        </div>

        {/* Simple Progress Visualisation */}
        <div className="mt-7">
          <div className="flex justify-between text-xs text-ivory/75">
            <span>Projected Goal Coverage</span>
            <span className="font-semibold text-limeaccent">
              {result.projectedCoveragePercent}%
            </span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-ivory/15">
            <div
              className="h-full rounded-full bg-limeaccent transition-all duration-300"
              style={{ width: `${result.projectedCoveragePercent}%` }}
            />
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ivory/80">
            {result.fundingGap > 0
              ? `At ${formatINR(sellingPrice)}/quintal, revenue drops to ${formatINR(result.expectedRevenue)}, leaving ${formatINR(result.availableForGoal)} available and creating a ${formatINR(result.fundingGap)} gap toward the ₹30,000 education goal.`
              : `At ${formatINR(sellingPrice)}/quintal, ${formatINR(result.availableForGoal)} remains after cultivation and household costs—covering the ₹30,000 education goal.`}
          </p>
        </div>

        <div className="mt-7 pt-5 border-t border-ivory/15">
          <Link
            to="/signup"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-limeaccent px-5 py-2.5 text-sm font-bold text-darkforest transition-colors hover:bg-harvest-light"
          >
            <span>Create My Personal Plan</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
