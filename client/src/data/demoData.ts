import type {
  FarmerProfile,
  FarmPlan,
  SapnaGoal,
  KhataExpense,
  BuyerOffer,
  HarvestRecord,
} from '../types';

export const DEMO_PROFILE: FarmerProfile = {
  name: 'Ram Prasad',
  contact: 'Demo Session (Patna, Bihar)',
  district: 'Patna',
  state: 'Bihar',
  preferredLanguage: 'en',
  consentLocalStorage: true,
};

export const DEMO_FARM_PLAN: FarmPlan = {
  landSize: 2,
  landUnit: 'acres',
  crop: 'Wheat',
  season: 'Rabi',
  irrigation: 'Tubewell',
  availableBudget: 26000,
  estimatedRemainingExpenses: 6000,
  expectedYieldPerAcre: 12.5, // 2 acres * 12.5 = 25 quintals
  expectedSellingPrice: 2400, // ₹2,400/quintal
  expectedHarvestDate: '2027-04-20',
  expectedPaymentDate: '2027-05-30',
  householdExpenses: 5000,
  loanRepayments: 0,
  emergencyReserve: 0,
};

export const DEMO_GOALS: SapnaGoal[] = [
  {
    id: 'demo-goal-1',
    title: "Daughter's College Education",
    category: 'education',
    targetAmount: 30000,
    actualSavings: 0,
    deadline: '2027-05-15',
    notes: 'First-year college admission and books',
    isPrimary: true,
    isArchived: false,
    createdAt: '2026-11-15T08:00:00.000Z',
  },
];

// Actual expenses sum to exactly ₹18,000 as specified in Demo Mode
export const DEMO_EXPENSES: KhataExpense[] = [
  {
    id: 'demo-exp-1',
    category: 'Seeds',
    amount: 4200,
    date: '2026-11-12',
    note: 'Certified wheat seeds (HD-2967)',
    createdAt: '2026-11-12T09:00:00.000Z',
  },
  {
    id: 'demo-exp-2',
    category: 'Fertilisers',
    amount: 4800,
    date: '2026-11-18',
    note: 'DAP and Urea basal application',
    createdAt: '2026-11-18T10:30:00.000Z',
  },
  {
    id: 'demo-exp-3',
    category: 'Machinery',
    amount: 3500,
    date: '2026-11-10',
    note: 'Tractor ploughing and rotavator',
    createdAt: '2026-11-10T11:15:00.000Z',
  },
  {
    id: 'demo-exp-4',
    category: 'Irrigation',
    amount: 3000,
    date: '2026-12-01',
    note: 'First and second tubewell irrigation',
    createdAt: '2026-12-01T07:45:00.000Z',
  },
  {
    id: 'demo-exp-5',
    category: 'Labour',
    amount: 2500,
    date: '2026-12-03',
    note: 'Sowing and field bunding labour',
    createdAt: '2026-12-03T16:00:00.000Z',
  },
];

export const DEMO_BUYER_OFFERS: BuyerOffer[] = [
  {
    id: 'demo-buyer-1',
    buyerName: 'Illustrative Buyer A (Local Mandi)',
    pricePerQuintal: 2400,
    quantityQuintals: 25,
    transportCost: 1250,
    otherSellingExpenses: 250,
    expectedPaymentDate: '2027-05-30',
    notes: 'Illustrative sample offer — replace with offers you receive',
  },
  {
    id: 'demo-buyer-2',
    buyerName: 'Illustrative Buyer B (Direct Village Collection)',
    pricePerQuintal: 2340,
    quantityQuintals: 25,
    transportCost: 0,
    otherSellingExpenses: 0,
    expectedPaymentDate: '2027-05-12',
    notes: 'Lower rate per quintal, but zero transport cost and earlier payment',
  },
];

export const DEMO_HARVEST_RECORDS: HarvestRecord[] = [
  {
    id: 'demo-hist-1',
    seasonLabel: 'Kharif 2026 (Illustrative)',
    crop: 'Paddy',
    actualYieldQuintals: 28,
    actualSalesRevenue: 58800,
    actualPaymentsReceived: 58800,
    actualSavingsAdded: 12000,
    recordedDate: '2026-10-25',
    notes: 'Illustrative past season record showing how harvest history is tracked.',
  },
];

export const BIHAR_DISTRICTS = [
  'Patna',
  'Gaya',
  'Nalanda',
  'Muzaffarpur',
  'Bhagalpur',
  'Darbhanga',
  'Purnia',
  'Begusarai',
  'Samastipur',
  'Rohtas',
  'Saran',
  'Vaishali',
  'East Champaran',
  'West Champaran',
  'Other District',
];

export const COMMON_CROPS = [
  'Wheat',
  'Paddy (Rice)',
  'Maize',
  'Lentils (Masoor)',
  'Gram (Chana)',
  'Mustard',
  'Potato',
  'Sugarcane',
  'Vegetables',
];
