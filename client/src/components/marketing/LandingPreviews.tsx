import React from 'react';
import { WifiOff, Check } from 'lucide-react';

export const RealDashboardFrame: React.FC = () => (
  <div className="overflow-hidden rounded-xl border border-border bg-white">
    {/* Browser-like Top Chrome */}
    <div className="flex items-center justify-between border-b border-border bg-ivory/60 px-5 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-charcoal">FasalSapna Workspace</span>
        <span className="text-xs text-muted">•</span>
        <span className="text-xs text-muted">Illustrative Preview (Patna, Bihar)</span>
      </div>
      <span className="text-xs font-medium text-forest">Saved on device</span>
    </div>

    <div className="grid grid-cols-1 lg:grid-cols-12">
      {/* Mini Sidebar */}
      <div className="hidden lg:block lg:col-span-3 border-r border-border bg-ivory/30 p-4 space-y-1.5 text-xs">
        <div className="rounded-md bg-sage px-3 py-2 font-semibold text-forest">Overview</div>
        <div className="px-3 py-2 text-muted">My Sapna</div>
        <div className="px-3 py-2 text-muted">Digital Khata</div>
        <div className="px-3 py-2 text-muted">Crop Planner</div>
        <div className="px-3 py-2 text-muted">Simulator</div>
        <div className="px-3 py-2 text-muted">AI Saathi</div>
      </div>

      {/* Main Preview Content */}
      <div className="lg:col-span-9 p-6 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="text-xl font-bold text-charcoal">Namaste, Ram</h3>
            <p className="text-sm text-muted">Wheat (Rabi) • 2 acres • Patna, Bihar</p>
          </div>
          <span className="text-xs font-medium text-muted">
            Goal Deadline: 15 May 2027
          </span>
        </div>

        {/* Personal Goal Highlight */}
        <div className="rounded-xl border border-border bg-ivory/50 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">
                Personal Goal — My Sapna
              </span>
              <p className="mt-1 text-lg font-bold text-charcoal">
                Daughter&apos;s College Education
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-xs text-muted block">Target</span>
              <span className="text-lg font-bold text-charcoal">₹30,000</span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-4 border-t border-border pt-4 text-sm">
            <div>
              <span className="text-xs text-muted block">Actual Savings</span>
              <span className="text-lg font-bold text-charcoal">₹0</span>
            </div>
            <div>
              <span className="text-xs text-muted block">Projected Harvest Contribution</span>
              <span className="text-lg font-bold text-forest">₹31,000</span>
            </div>
          </div>
        </div>

        {/* 4 Essential Metrics */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 text-sm">
          <div className="rounded-lg border border-border p-3.5">
            <span className="text-xs text-muted block">Expected Revenue</span>
            <span className="mt-1 block text-lg font-bold text-charcoal">₹60,000</span>
          </div>
          <div className="rounded-lg border border-border p-3.5">
            <span className="text-xs text-muted block">Cultivation Cost</span>
            <span className="mt-1 block text-lg font-bold text-charcoal">₹24,000</span>
          </div>
          <div className="rounded-lg border border-border p-3.5">
            <span className="text-xs text-muted block">Farm Profit</span>
            <span className="mt-1 block text-lg font-bold text-forest">₹36,000</span>
          </div>
          <div className="rounded-lg border border-border p-3.5">
            <span className="text-xs text-muted block">Remaining Budget</span>
            <span className="mt-1 block text-lg font-bold text-charcoal">₹8,000</span>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const FeatureShowcasePreview: React.FC<{
  type: 'sapna' | 'khata' | 'simulator' | 'saathi';
}> = ({ type }) => {
  if (type === 'sapna') {
    return (
      <div className="rounded-xl border border-border bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-forest">
              My Sapna
            </span>
            <h4 className="mt-1 text-lg font-bold text-charcoal">
              Daughter&apos;s College Education
            </h4>
          </div>
          <span className="text-xs font-medium text-muted">Due 15 May 2027</span>
        </div>

        <div className="grid grid-cols-3 gap-4 text-sm">
          <div>
            <span className="text-xs text-muted block">Target</span>
            <span className="mt-1 block text-lg font-bold text-charcoal">₹30,000</span>
          </div>
          <div>
            <span className="text-xs text-muted block">Actual Saved</span>
            <span className="mt-1 block text-lg font-bold text-charcoal">₹0</span>
          </div>
          <div>
            <span className="text-xs text-muted block">Projected</span>
            <span className="mt-1 block text-lg font-bold text-forest">₹31,000</span>
          </div>
        </div>

        <div>
          <div className="flex justify-between text-xs text-muted">
            <span>Projected Harvest Coverage</span>
            <span className="font-semibold text-forest">100%</span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-border overflow-hidden">
            <div className="h-full w-full bg-forest rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (type === 'khata') {
    const rows = [
      { cat: 'Fertilisers', note: 'DAP & Urea basal application', date: '18 Nov', amt: '₹4,800' },
      { cat: 'Seeds', note: 'Certified wheat seeds (HD-2967)', date: '12 Nov', amt: '₹4,200' },
      { cat: 'Machinery', note: 'Tractor ploughing', date: '10 Nov', amt: '₹3,500' },
      { cat: 'Irrigation', note: 'Tubewell irrigation', date: '01 Dec', amt: '₹3,000' },
    ];
    return (
      <div className="rounded-xl border border-border bg-white p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <span className="text-base font-bold text-charcoal">Digital Khata</span>
          <span className="text-sm font-semibold text-forest">₹18,000 recorded</span>
        </div>
        <div className="divide-y divide-border">
          {rows.map((r) => (
            <div key={r.cat} className="flex items-center justify-between py-3.5 text-sm">
              <div>
                <p className="font-semibold text-charcoal">{r.cat}</p>
                <p className="text-xs text-muted">
                  {r.note} • {r.date}
                </p>
              </div>
              <span className="font-bold text-charcoal">{r.amt}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (type === 'simulator') {
    return (
      <div className="rounded-xl border border-border bg-white p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <span className="text-base font-bold text-charcoal">Scenario Comparison</span>
          <span className="text-xs font-medium text-muted">Lower Market Price (-₹400/qtl)</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="rounded-lg border border-border bg-ivory/40 p-4">
            <span className="text-xs text-muted block">Baseline (₹2,400/qtl)</span>
            <span className="mt-1 block text-xl font-bold text-charcoal">₹31,000</span>
            <span className="mt-1 block text-xs text-forest">₹0 funding gap</span>
          </div>
          <div className="rounded-lg border border-border bg-ivory/40 p-4">
            <span className="text-xs text-muted block">Simulated (₹2,000/qtl)</span>
            <span className="mt-1 block text-xl font-bold text-charcoal">₹21,000</span>
            <span className="mt-1 block text-xs text-status-warning font-semibold">
              ₹9,000 funding gap
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-white p-6 sm:p-8 space-y-5">
      <div className="flex items-center justify-between border-b border-border pb-4">
        <span className="text-base font-bold text-charcoal">Reverse Planner & AI Saathi</span>
        <span className="text-xs font-medium text-muted">Calculated Preview</span>
      </div>
      <div className="space-y-3 text-sm">
        <div className="flex items-center justify-between rounded-lg border border-border bg-ivory/40 px-4 py-3">
          <span className="text-muted">Required Selling Price (25 qtl)</span>
          <span className="font-bold text-forest">₹2,360 / qtl</span>
        </div>
        <div className="rounded-lg border border-border p-4 text-xs leading-relaxed text-charcoal">
          <span className="block font-semibold text-forest mb-1">AI Saathi Preview</span>
          Expected payment (30 May 2027) arrives 15 days after your 15 May education deadline.
          Comparing early-payment buyers can help bridge this timing gap.
        </div>
      </div>
    </div>
  );
};

export const OfflinePhoneFrame: React.FC = () => (
  <div className="mx-auto w-full max-w-[320px] rounded-[28px] border-[6px] border-charcoal bg-white p-5">
    <div className="flex items-center justify-between border-b border-border pb-3">
      <span className="text-sm font-bold text-charcoal">FasalSapna</span>
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-charcoal">
        <WifiOff className="h-3.5 w-3.5 text-status-warning" />
        Offline Mode
      </span>
    </div>
    <div className="mt-4 space-y-3">
      <div className="rounded-xl border border-border bg-ivory/60 p-4">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-forest">
          My Sapna
        </span>
        <p className="mt-1 text-base font-bold text-charcoal">Education Goal</p>
        <p className="mt-2 text-sm text-muted">
          Projected: <strong className="text-charcoal">₹31,000</strong> / ₹30,000
        </p>
      </div>
      <div className="rounded-xl border border-border p-4 space-y-2 text-xs text-charcoal">
        <div className="flex items-center gap-2 font-semibold text-forest">
          <Check className="h-4 w-4" />
          <span>Khata expense saved on device</span>
        </div>
        <p className="text-muted leading-relaxed">
          All calculations and local entries work without mobile data.
        </p>
      </div>
    </div>
  </div>
);
