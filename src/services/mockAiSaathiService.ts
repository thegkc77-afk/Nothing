import type {
  FarmerProfile,
  FarmPlan,
  SapnaGoal,
  KhataExpense,
  BuyerOffer,
  HarvestRecord,
  PlanningCalculationResult,
} from '../types';
import { formatDisplayDate, formatINR } from '../utils/calculations';

export interface AiSaathiContext {
  profile: FarmerProfile;
  farmPlan: FarmPlan;
  primaryGoal: SapnaGoal | null;
  expenses: KhataExpense[];
  buyerOffers: BuyerOffer[];
  calculations: PlanningCalculationResult;
}

export interface AiSaathiService {
  askQuestion(question: string, context: AiSaathiContext): Promise<{
    answer: string;
    isMockPreview: boolean;
  }>;
}

/**
 * Deterministic frontend preview service for AI Saathi.
 * Clearly labelled as a frontend calculation preview — NOT connected to Gemini API yet.
 * Ready to be swapped for a backend Gemini endpoint in the next phase.
 */
export const mockAiSaathiService: AiSaathiService = {
  async askQuestion(question: string, ctx: AiSaathiContext): Promise<{
    answer: string;
    isMockPreview: boolean;
  }> {
    // Brief natural pause to show loading state cleanly
    await new Promise((resolve) => setTimeout(resolve, 420));

    const q = question.toLowerCase();
    const { farmPlan, primaryGoal, calculations, profile } = ctx;
    const goalName = primaryGoal?.title || 'your personal goal';

    if (q.includes('support') || q.includes('dream') || q.includes('goal') || q.includes('enough')) {
      if (!primaryGoal) {
        return {
          isMockPreview: true,
          answer: `Preview Guidance (Calculated from your local farm plan): Your ${farmPlan.crop} plan projects ${formatINR(calculations.expectedProfit)} in farm profit and ${formatINR(calculations.availableForGoal)} in available income after household and loan obligations. You haven't set a primary personal goal yet—visit My Sapna to link a goal.`,
        };
      }
      if (calculations.fundingGap === 0) {
        const timingNote = calculations.isPaymentAfterDeadline
          ? ` However, your expected payment date (${formatDisplayDate(farmPlan.expectedPaymentDate)}) is ${calculations.deadlineMismatchDays} days after your ${formatDisplayDate(primaryGoal.deadline)} deadline.`
          : ` Your expected payment date (${formatDisplayDate(farmPlan.expectedPaymentDate)}) also arrives before your ${formatDisplayDate(primaryGoal.deadline)} deadline.`;
        return {
          isMockPreview: true,
          answer: `Preview Guidance (Calculated): Yes, based on your current numbers, your ${farmPlan.crop} harvest can support "${goalName}". After ${formatINR(calculations.estimatedCultivationCost)} in cultivation costs and ${formatINR(calculations.financialObligations)} in obligations, you have ${formatINR(calculations.availableForGoal)} available for a remaining goal of ${formatINR(calculations.remainingGoal)}.${timingNote}`,
        };
      }
      return {
        isMockPreview: true,
        answer: `Preview Guidance (Calculated): At your current expected price of ${formatINR(farmPlan.expectedSellingPrice)}/quintal, your available income (${formatINR(calculations.availableForGoal)}) falls short of "${goalName}" (${formatINR(calculations.remainingGoal)}) by ${formatINR(calculations.fundingGap)}. To close this gap, you would need roughly ${formatINR(calculations.requiredSellingPrice)}/quintal or ${formatINR(calculations.fundingGap)} in cost savings or additional savings.`,
      };
    }

    if (q.includes('spend') || q.includes('budget') || q.includes('expense') || q.includes('khata')) {
      const remainingBudget = farmPlan.availableBudget - calculations.actualExpenses;
      const maxExtraBeforeGap = Math.max(
        0,
        calculations.availableForGoal - calculations.remainingGoal
      );
      return {
        isMockPreview: true,
        answer: `Preview Guidance (Calculated from Digital Khata): You have recorded ${formatINR(calculations.actualExpenses)} in actual expenses so far against your ${formatINR(farmPlan.availableBudget)} budget (${remainingBudget >= 0 ? `${formatINR(remainingBudget)} remaining` : `${formatINR(Math.abs(remainingBudget))} over budget`}). Including your ${formatINR(farmPlan.estimatedRemainingExpenses)} estimated remaining cost, you have a buffer of ${formatINR(maxExtraBeforeGap)} before extra spending creates a funding gap for "${goalName}".`,
      };
    }

    if (q.includes('price') || q.includes('decrease') || q.includes('drop') || q.includes('lower')) {
      const lowerPrice = Math.max(0, Math.round(farmPlan.expectedSellingPrice * 0.85));
      const dropPerQuintal = farmPlan.expectedSellingPrice - lowerPrice;
      const revenueDrop = Math.round(calculations.expectedTotalYield * dropPerQuintal);
      const newAvailable = Math.max(0, calculations.availableForGoal - revenueDrop);
      const newGap = Math.max(0, calculations.remainingGoal - newAvailable);
      return {
        isMockPreview: true,
        answer: `Preview Guidance (Calculated): If your ${farmPlan.crop} selling price drops by 15% (from ${formatINR(farmPlan.expectedSellingPrice)} to ${formatINR(lowerPrice)}/quintal), your revenue across ${calculations.expectedTotalYield} quintals drops by ${formatINR(revenueDrop)}. Available income for "${goalName}" would fall to ${formatINR(newAvailable)}${newGap > 0 ? `, creating a funding gap of ${formatINR(newGap)}` : ', still covering your goal'}. Try testing exact numbers in the Dream Simulator.`,
      };
    }

    if (q.includes('payment') || q.includes('deadline') || q.includes('when') || q.includes('arrive') || q.includes('date')) {
      if (!primaryGoal) {
        return {
          isMockPreview: true,
          answer: `Preview Guidance (Calculated): Your expected harvest payment date is ${formatDisplayDate(farmPlan.expectedPaymentDate)}. Add a personal goal with a target deadline in My Sapna to check whether payment arrives on time.`,
        };
      }
      if (calculations.deadlineMismatchDays === null) {
        return {
          isMockPreview: true,
          answer: `Preview Guidance (Calculated): Please set both your expected payment date and your goal deadline so I can check for timing mismatches.`,
        };
      }
      if (calculations.deadlineMismatchDays > 0) {
        return {
          isMockPreview: true,
          answer: `Preview Guidance (Calculated): Timing Alert — Your expected payment (${formatDisplayDate(farmPlan.expectedPaymentDate)}) arrives ${calculations.deadlineMismatchDays} days AFTER your "${goalName}" deadline (${formatDisplayDate(primaryGoal.deadline)}). Even if total harvest income is enough, you may want to compare buyers offering earlier payment or plan a short-term bridge.`,
        };
      }
      return {
        isMockPreview: true,
        answer: `Preview Guidance (Calculated): Your expected payment date (${formatDisplayDate(farmPlan.expectedPaymentDate)}) is ${Math.abs(calculations.deadlineMismatchDays)} days BEFORE your "${goalName}" deadline (${formatDisplayDate(primaryGoal.deadline)}).`,
      };
    }

    return {
      isMockPreview: true,
      answer: `Namaste ${profile.name} (Frontend Preview Response — not connected to live Gemini AI yet): Based on your ${farmPlan.landSize} ${farmPlan.landUnit} ${farmPlan.crop} plan, your expected revenue is ${formatINR(calculations.expectedRevenue)} with ${formatINR(calculations.expectedProfit)} expected profit and ${formatINR(calculations.availableForGoal)} available for "${goalName}". Ask me about your goal coverage, remaining budget, price drops, or payment deadlines.`,
    };
  },
};

export interface ExportedRecordsPayload {
  exportedAt: string;
  app: 'FasalSapna';
  version: '1.0-frontend-prototype';
  profile: FarmerProfile;
  farmPlan: FarmPlan;
  goals: SapnaGoal[];
  expenses: KhataExpense[];
  buyerOffers: BuyerOffer[];
  harvestRecords: HarvestRecord[];
}
