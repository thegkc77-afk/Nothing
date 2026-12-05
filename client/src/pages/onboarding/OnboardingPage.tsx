import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  GraduationCap,
  Home,
  Landmark,
  PiggyBank,
  Tractor,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '../../components/ui/BrandLogo';
import { PageMeta } from '../../components/ui/PageMeta';
import { useAppStore, useActiveDataset } from '../../store/useAppStore';
import { BIHAR_DISTRICTS, COMMON_CROPS } from '../../data/demoData';
import type {
  CropSeason,
  GoalCategory,
  IrrigationType,
  LandUnit,
} from '../../types';
import { calculateHarvestPlan, formatINR, toAcres } from '../../utils/calculations';
import { farmerService } from '../../services/farmerService';
import { seasonService } from '../../services/seasonService';
import { goalService } from '../../services/goalService';
import { dashboardService } from '../../services/plannerService';
import { ApiError } from '../../services/apiClient';

const GOAL_OPTIONS: {
  id: GoalCategory;
  label: string;
  defaultTitle: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'education', label: "Children's Education", defaultTitle: "Children's Education", icon: GraduationCap },
  { id: 'home', label: 'Build a Home', defaultTitle: 'Build a Family Home', icon: Home },
  { id: 'loan', label: 'Repay a Loan', defaultTitle: 'Repay Farm Loan', icon: Landmark },
  { id: 'savings', label: 'Family Savings', defaultTitle: 'Family Security Savings', icon: PiggyBank },
  { id: 'equipment', label: 'Farming Equipment', defaultTitle: 'Farming Equipment', icon: Tractor },
  { id: 'custom', label: 'Custom Goal', defaultTitle: 'Personal Family Goal', icon: Sparkles },
];

export const OnboardingPage: React.FC = () => {
  const dataset = useActiveDataset();
  const sessionMode = useAppStore((s) => s.sessionMode);
  const completeOnboarding = useAppStore((s) => s.completeOnboarding);
  const hydrateFromDashboard = useAppStore((s) => s.hydrateFromDashboard);
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Step 1
  const [district, setDistrict] = useState(dataset.profile.district || 'Patna');
  const [landSize, setLandSize] = useState(dataset.farmPlan.landSize || 2);
  const [landUnit, setLandUnit] = useState<LandUnit>(dataset.farmPlan.landUnit || 'acres');
  const [crop, setCrop] = useState(dataset.farmPlan.crop || 'Wheat');
  const [season, setSeason] = useState<CropSeason>(dataset.farmPlan.season || 'Rabi');
  const [irrigation, setIrrigation] = useState<IrrigationType>(
    dataset.farmPlan.irrigation || 'Tubewell'
  );

  // Step 2
  const [availableBudget, setAvailableBudget] = useState(dataset.farmPlan.availableBudget || 25000);
  const [estimatedCost, setEstimatedCost] = useState(
    dataset.farmPlan.estimatedRemainingExpenses || 24000
  );
  const [expectedYieldPerAcre, setExpectedYieldPerAcre] = useState(
    dataset.farmPlan.expectedYieldPerAcre || 12.5
  );
  const [expectedSellingPrice, setExpectedSellingPrice] = useState(
    dataset.farmPlan.expectedSellingPrice || 2400
  );
  const [expectedHarvestDate, setExpectedHarvestDate] = useState(
    dataset.farmPlan.expectedHarvestDate || '2027-04-20'
  );
  const [expectedPaymentDate, setExpectedPaymentDate] = useState(
    dataset.farmPlan.expectedPaymentDate || '2027-05-20'
  );

  // Step 3
  const [householdExpenses, setHouseholdExpenses] = useState(
    dataset.farmPlan.householdExpenses || 5000
  );
  const [loanRepayments, setLoanRepayments] = useState(dataset.farmPlan.loanRepayments || 0);
  const [emergencyReserve, setEmergencyReserve] = useState(dataset.farmPlan.emergencyReserve || 0);
  const [existingSavings, setExistingSavings] = useState(0);

  // Step 4
  const [skipGoal, setSkipGoal] = useState(false);
  const [goalCategory, setGoalCategory] = useState<GoalCategory>('education');
  const [goalTitle, setGoalTitle] = useState("Children's Education");
  const [goalTarget, setGoalTarget] = useState(30000);
  const [goalDeadline, setGoalDeadline] = useState('2027-05-15');

  const landInAcres = toAcres(landSize, landUnit);
  const summary = calculateHarvestPlan({
    landArea: landInAcres,
    expectedYieldPerAcre,
    expectedSellingPrice,
    actualExpenses: 0,
    estimatedRemainingExpenses: estimatedCost,
    householdExpenses,
    loanRepayments,
    emergencyReserve,
    targetAmount: skipGoal ? 0 : goalTarget,
    actualSavings: skipGoal ? 0 : existingSavings,
    expectedPaymentDate,
    goalDeadline: skipGoal ? undefined : goalDeadline,
  });

  const handleFinish = async () => {
    setSaveError('');
    const farmPlanPayload = {
      landSize,
      landUnit,
      crop,
      season,
      irrigation,
      availableBudget,
      estimatedRemainingExpenses: estimatedCost,
      expectedYieldPerAcre,
      expectedSellingPrice,
      expectedHarvestDate,
      expectedPaymentDate,
      householdExpenses,
      loanRepayments,
      emergencyReserve,
    };

    if (sessionMode === 'user') {
      setSaving(true);
      try {
        await farmerService.saveProfile({
          preferredName: dataset.profile.name || 'Farmer',
          state: 'Bihar',
          district,
          landArea: landSize,
          landUnit,
          ...(landUnit === 'bigha' ? { bighaConversionFactor: 0.625 } : {}),
          irrigationType: irrigation,
          preferredLanguage: 'en',
        });

        const { season: createdSeason } = await seasonService.createSeason({
          cropName: crop,
          seasonName: season,
          landAreaAcres: landInAcres,
          expectedHarvestDate,
          expectedPaymentDate,
          cultivationBudget: availableBudget,
          estimatedRemainingExpenses: estimatedCost,
          expectedYieldPerAcre,
          expectedPricePerQuintal: expectedSellingPrice,
          householdExpenses,
          loanRepayment: loanRepayments,
          emergencyReserve,
          status: 'active',
        });

        if (!skipGoal) {
          await goalService.createGoal({
            seasonId: String(createdSeason._id),
            title: goalTitle.trim() || 'Personal Goal',
            category: goalCategory === 'savings' ? 'family-savings' : goalCategory,
            targetAmount: Math.max(0, goalTarget),
            actualSavings: Math.max(0, existingSavings),
            deadline: goalDeadline,
            isPrimary: true,
          });
        }

        await farmerService.completeOnboarding();
        const dash = await dashboardService.getDashboard();
        hydrateFromDashboard(dash);
        navigate('/app/dashboard');
      } catch (err) {
        if (err instanceof ApiError) {
          setSaveError(err.message);
        } else {
          setSaveError('Unable to save onboarding details. Please check your connection.');
        }
      } finally {
        setSaving(false);
      }
      return;
    }

    completeOnboarding({
      profile: { district },
      farmPlan: farmPlanPayload,
      goal: skipGoal
        ? null
        : {
            title: goalTitle.trim() || 'Personal Goal',
            category: goalCategory,
            targetAmount: Math.max(0, goalTarget),
            actualSavings: Math.max(0, existingSavings),
            deadline: goalDeadline,
            isPrimary: true,
          },
    });
    navigate('/app/dashboard');
  };

  const stepLabels = [
    'About your farm',
    'Cultivation plan',
    'Responsibilities',
    'Your dream',
    'Harvest plan',
  ];

  return (
    <div className="min-h-screen bg-cream pb-16">
      <PageMeta title="Farmer Onboarding — FasalSapna" />

      {/* Top Bar */}
      <header className="border-b border-border bg-white px-4 py-3.5 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between">
          <BrandLogo variant="full" theme="dark" size="sm" />
          <span className="text-xs font-semibold uppercase tracking-wider text-forest">
            Step {step} of 5
          </span>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-8 sm:px-6">
        {/* Progress Indicator */}
        <div className="mb-8">
          <div className="flex items-center justify-between gap-2">
            {stepLabels.map((label, idx) => {
              const num = idx + 1;
              const isDone = num < step;
              const isCurrent = num === step;
              return (
                <div key={label} className="flex flex-1 flex-col items-center">
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                      isDone
                        ? 'bg-forest text-white'
                        : isCurrent
                        ? 'border-2 border-forest bg-white text-forest'
                        : 'border border-border bg-white text-ink-secondary'
                    }`}
                  >
                    {isDone ? <Check className="h-4 w-4" /> : num}
                  </div>
                  <span className="mt-1.5 hidden text-center text-[11px] font-medium text-ink-secondary sm:block">
                    {label}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-border">
            <div
              className="h-full bg-forest transition-all duration-300"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        {/* Card Container */}
        <div className="rounded-xl border border-border bg-white p-6 sm:p-8 shadow-sm">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-bold text-ink">
                  Step 1 — About your farm
                </h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  Tell us about your land and the crop you are planning this season.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-district" className="block text-sm font-semibold text-ink">
                    District
                  </label>
                  <select
                    id="ob-district"
                    value={district}
                    onChange={(e) => setDistrict(e.target.value)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  >
                    {BIHAR_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-crop" className="block text-sm font-semibold text-ink">
                    Primary Crop
                  </label>
                  <select
                    id="ob-crop"
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  >
                    {COMMON_CROPS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-land" className="block text-sm font-semibold text-ink">
                    Land Size
                  </label>
                  <input
                    id="ob-land"
                    type="number"
                    min={0.1}
                    step={0.1}
                    value={landSize}
                    onChange={(e) => setLandSize(Math.max(0.1, Number(e.target.value) || 0))}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-unit" className="block text-sm font-semibold text-ink">
                    Land Unit
                  </label>
                  <select
                    id="ob-unit"
                    value={landUnit}
                    onChange={(e) => setLandUnit(e.target.value as LandUnit)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  >
                    <option value="acres">Acres</option>
                    <option value="bigha">Bigha</option>
                    <option value="hectares">Hectares</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-season" className="block text-sm font-semibold text-ink">
                    Season
                  </label>
                  <select
                    id="ob-season"
                    value={season}
                    onChange={(e) => setSeason(e.target.value as CropSeason)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  >
                    <option value="Rabi">Rabi</option>
                    <option value="Kharif">Kharif</option>
                    <option value="Zaid">Zaid</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-irrigation" className="block text-sm font-semibold text-ink">
                    Irrigation Availability
                  </label>
                  <select
                    id="ob-irrigation"
                    value={irrigation}
                    onChange={(e) => setIrrigation(e.target.value as IrrigationType)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  >
                    <option value="Tubewell">Tubewell</option>
                    <option value="Canal">Canal</option>
                    <option value="Rainfed">Rainfed</option>
                    <option value="Drip / Sprinkler">Drip / Sprinkler</option>
                    <option value="Mixed">Mixed</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-bold text-ink">
                  Step 2 — Your cultivation plan
                </h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  Enter your seasonal budget, expected yield, and expected payment timeline.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-budget" className="block text-sm font-semibold text-ink">
                    Available Cultivation Budget (₹)
                  </label>
                  <input
                    id="ob-budget"
                    type="number"
                    min={0}
                    step={500}
                    value={availableBudget}
                    onChange={(e) => setAvailableBudget(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-cost" className="block text-sm font-semibold text-ink">
                    Estimated Cultivation Cost (₹)
                  </label>
                  <input
                    id="ob-cost"
                    type="number"
                    min={0}
                    step={500}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-yield" className="block text-sm font-semibold text-ink">
                    Expected Yield (quintals per acre)
                  </label>
                  <input
                    id="ob-yield"
                    type="number"
                    min={0}
                    step={0.5}
                    value={expectedYieldPerAcre}
                    onChange={(e) =>
                      setExpectedYieldPerAcre(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                  <p className="mt-1 text-xs text-ink-secondary">
                    Total expected yield: {summary.expectedTotalYield} quintals
                  </p>
                </div>

                <div>
                  <label htmlFor="ob-price" className="block text-sm font-semibold text-ink">
                    Expected Selling Price (₹ / quintal)
                  </label>
                  <input
                    id="ob-price"
                    type="number"
                    min={0}
                    step={50}
                    value={expectedSellingPrice}
                    onChange={(e) =>
                      setExpectedSellingPrice(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-harvest-date" className="block text-sm font-semibold text-ink">
                    Expected Harvest Date
                  </label>
                  <input
                    id="ob-harvest-date"
                    type="date"
                    value={expectedHarvestDate}
                    onChange={(e) => setExpectedHarvestDate(e.target.value)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-payment-date" className="block text-sm font-semibold text-ink">
                    Expected Payment Date
                  </label>
                  <input
                    id="ob-payment-date"
                    type="date"
                    value={expectedPaymentDate}
                    onChange={(e) => setExpectedPaymentDate(e.target.value)}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="font-heading text-2xl font-bold text-ink">
                  Step 3 — Your financial responsibilities
                </h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  These obligations are deducted from farm profit so you see what is truly
                  available for your dream.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-household" className="block text-sm font-semibold text-ink">
                    Household Expenses (₹)
                  </label>
                  <input
                    id="ob-household"
                    type="number"
                    min={0}
                    step={500}
                    value={householdExpenses}
                    onChange={(e) =>
                      setHouseholdExpenses(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-loans" className="block text-sm font-semibold text-ink">
                    Loan Repayments (₹)
                  </label>
                  <input
                    id="ob-loans"
                    type="number"
                    min={0}
                    step={500}
                    value={loanRepayments}
                    onChange={(e) => setLoanRepayments(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-emergency" className="block text-sm font-semibold text-ink">
                    Emergency Reserve (₹)
                  </label>
                  <input
                    id="ob-emergency"
                    type="number"
                    min={0}
                    step={500}
                    value={emergencyReserve}
                    onChange={(e) =>
                      setEmergencyReserve(Math.max(0, Number(e.target.value) || 0))
                    }
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="ob-savings" className="block text-sm font-semibold text-ink">
                    Existing Goal Savings (₹)
                  </label>
                  <input
                    id="ob-savings"
                    type="number"
                    min={0}
                    step={500}
                    value={existingSavings}
                    onChange={(e) => setExistingSavings(Math.max(0, Number(e.target.value) || 0))}
                    className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h1 className="font-heading text-2xl font-bold text-ink">
                    Step 4 — What is your dream?
                  </h1>
                  <p className="mt-1 text-sm text-ink-secondary">
                    Choose a personal goal you want this harvest to support.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSkipGoal((v) => !v)}
                  className="min-h-[40px] rounded-md border border-border px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-cream"
                >
                  {skipGoal ? 'Add a Personal Goal' : 'Skip for now'}
                </button>
              </div>

              {skipGoal ? (
                <div className="rounded-lg border border-border bg-cream/60 p-6 text-center text-sm text-ink-secondary">
                  You chose to skip setting a personal goal for now. You can add one anytime in{' '}
                  <strong>My Sapna</strong>.
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {GOAL_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const selected = goalCategory === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setGoalCategory(opt.id);
                            setGoalTitle(opt.defaultTitle);
                          }}
                          className={`flex min-h-[88px] flex-col items-start justify-between rounded-lg border p-3.5 text-left transition-colors ${
                            selected
                              ? 'border-forest bg-sage text-forest'
                              : 'border-border bg-white text-ink hover:bg-cream/60'
                          }`}
                        >
                          <Icon className="h-5 w-5" />
                          <span className="mt-2 font-heading text-sm font-semibold">
                            {opt.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 pt-2">
                    <div className="sm:col-span-3">
                      <label htmlFor="ob-goal-title" className="block text-sm font-semibold text-ink">
                        Goal Name
                      </label>
                      <input
                        id="ob-goal-title"
                        type="text"
                        value={goalTitle}
                        onChange={(e) => setGoalTitle(e.target.value)}
                        className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label htmlFor="ob-goal-amount" className="block text-sm font-semibold text-ink">
                        Target Amount (₹)
                      </label>
                      <input
                        id="ob-goal-amount"
                        type="number"
                        min={0}
                        step={1000}
                        value={goalTarget}
                        onChange={(e) => setGoalTarget(Math.max(0, Number(e.target.value) || 0))}
                        className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                      />
                    </div>

                    <div>
                      <label htmlFor="ob-goal-deadline" className="block text-sm font-semibold text-ink">
                        Goal Deadline
                      </label>
                      <input
                        id="ob-goal-deadline"
                        type="date"
                        value={goalDeadline}
                        onChange={(e) => setGoalDeadline(e.target.value)}
                        className="mt-1.5 w-full min-h-[48px] rounded-md border border-border bg-cream/40 px-3.5 text-base text-ink focus:border-forest focus:outline-none"
                      />
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <div>
                <h1 className="font-heading text-2xl font-bold text-ink">
                  Step 5 — Your harvest plan summary
                </h1>
                <p className="mt-1 text-sm text-ink-secondary">
                  Here is how your {crop} plan in {district} looks right now.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-cream/50 p-4">
                  <p className="text-xs uppercase tracking-wider text-ink-secondary">
                    Expected Harvest Revenue
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-ink">
                    {formatINR(summary.expectedRevenue)}
                  </p>
                  <p className="text-xs text-ink-secondary mt-1">
                    {summary.expectedTotalYield} quintals × {formatINR(expectedSellingPrice)}/qtl
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-cream/50 p-4">
                  <p className="text-xs uppercase tracking-wider text-ink-secondary">
                    Expected Farm Profit
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-ink">
                    {formatINR(summary.expectedProfit)}
                  </p>
                  <p className="text-xs text-ink-secondary mt-1">
                    After {formatINR(summary.estimatedCultivationCost)} cultivation cost
                  </p>
                </div>

                <div className="rounded-lg border border-border bg-sage/60 p-4">
                  <p className="text-xs uppercase tracking-wider text-forest">
                    Available for Your Goal
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-forest">
                    {formatINR(summary.availableForGoal)}
                  </p>
                  <p className="text-xs text-ink-secondary mt-1">
                    After {formatINR(summary.financialObligations)} obligations
                  </p>
                </div>

                {!skipGoal && (
                  <div className="rounded-lg border border-border bg-forest p-4 text-white">
                    <p className="text-xs uppercase tracking-wider text-harvest">
                      Goal: {goalTitle}
                    </p>
                    <p className="mt-1 font-heading text-2xl font-bold">
                      {formatINR(goalTarget)}
                    </p>
                    <p className="text-xs text-cream/80 mt-1">
                      {summary.fundingGap > 0
                        ? `Funding gap: ${formatINR(summary.fundingGap)}`
                        : 'Projected income covers your goal'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}

          {saveError && (
            <div role="alert" className="mt-4 rounded-md border border-status-error/30 bg-red-50 px-4 py-3 text-sm text-status-error">
              {saveError}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-border pt-6">
            {step > 1 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                disabled={saving}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md border border-border bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-cream"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                Next
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={saving}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-md bg-forest px-6 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep disabled:opacity-60"
              >
                {saving ? 'Saving Farm Plan...' : 'Open My Dashboard'}
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
