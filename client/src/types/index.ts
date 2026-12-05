export type SessionMode = 'none' | 'demo' | 'user';

export type LandUnit = 'acres' | 'bigha' | 'hectares';

export type CropSeason = 'Rabi' | 'Kharif' | 'Zaid';

export type IrrigationType = 'Canal' | 'Tubewell' | 'Rainfed' | 'Drip / Sprinkler' | 'Mixed';

export type GoalCategory =
  | 'education'
  | 'home'
  | 'loan'
  | 'savings'
  | 'equipment'
  | 'custom';

export type ExpenseCategory =
  | 'Seeds'
  | 'Fertilisers'
  | 'Irrigation'
  | 'Labour'
  | 'Machinery'
  | 'Transportation'
  | 'Crop Protection'
  | 'Storage'
  | 'Other';

export interface FarmerProfile {
  name: string;
  contact?: string;
  district: string;
  state: string;
  preferredLanguage: 'en' | 'hi';
  consentLocalStorage: boolean;
}

export interface FarmPlan {
  landSize: number;
  landUnit: LandUnit;
  crop: string;
  season: CropSeason;
  irrigation: IrrigationType;
  availableBudget: number;
  estimatedRemainingExpenses: number;
  expectedYieldPerAcre: number;
  expectedSellingPrice: number;
  expectedHarvestDate: string; // YYYY-MM-DD
  expectedPaymentDate: string; // YYYY-MM-DD
  householdExpenses: number;
  loanRepayments: number;
  emergencyReserve: number;
}

export interface SapnaGoal {
  id: string;
  title: string;
  category: GoalCategory;
  targetAmount: number;
  actualSavings: number;
  deadline: string; // YYYY-MM-DD
  notes?: string;
  isPrimary: boolean;
  isArchived: boolean;
  createdAt: string;
}

export interface KhataExpense {
  id: string;
  category: ExpenseCategory;
  amount: number;
  date: string; // YYYY-MM-DD
  note: string;
  createdAt: string;
}

export interface BuyerOffer {
  id: string;
  buyerName: string;
  pricePerQuintal: number;
  quantityQuintals: number;
  transportCost: number;
  otherSellingExpenses: number;
  expectedPaymentDate: string; // YYYY-MM-DD
  notes?: string;
}

export interface HarvestRecord {
  id: string;
  seasonLabel: string;
  crop: string;
  actualYieldQuintals: number;
  actualSalesRevenue: number;
  actualPaymentsReceived: number;
  actualSavingsAdded: number;
  completedGoalTitle?: string;
  recordedDate: string; // YYYY-MM-DD
  notes?: string;
}

export interface PlanningCalculationInput {
  landArea: number;
  expectedYieldPerAcre: number;
  expectedSellingPrice: number;
  actualExpenses: number;
  estimatedRemainingExpenses: number;
  householdExpenses: number;
  loanRepayments: number;
  emergencyReserve: number;
  targetAmount: number;
  actualSavings: number;
  expectedPaymentDate?: string;
  goalDeadline?: string;
}

export interface PlanningCalculationResult {
  expectedTotalYield: number;
  expectedRevenue: number;
  actualExpenses: number;
  estimatedRemainingExpenses: number;
  estimatedCultivationCost: number;
  expectedProfit: number;
  financialObligations: number;
  disposableIncome: number;
  availableForGoal: number;
  remainingGoal: number;
  fundingGap: number;
  projectedCoveragePercent: number;
  actualCoveragePercent: number;
  requiredRevenue: number;
  requiredSellingPrice: number;
  requiredProductionQuintals: number;
  deadlineMismatchDays: number | null; // positive = payment arrives AFTER goal deadline
  isPaymentAfterDeadline: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isMockPreview?: boolean;
  source?: 'gemini' | 'calculation-engine' | 'demo-preview';
}
