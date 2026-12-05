import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  SessionMode,
  FarmerProfile,
  FarmPlan,
  SapnaGoal,
  KhataExpense,
  BuyerOffer,
  HarvestRecord,
  ChatMessage,
} from '../types';
import {
  DEMO_PROFILE,
  DEMO_FARM_PLAN,
  DEMO_GOALS,
  DEMO_EXPENSES,
  DEMO_BUYER_OFFERS,
  DEMO_HARVEST_RECORDS,
} from '../data/demoData';

export interface WorkspaceDataset {
  onboardingComplete: boolean;
  profile: FarmerProfile;
  farmPlan: FarmPlan;
  goals: SapnaGoal[];
  expenses: KhataExpense[];
  buyerOffers: BuyerOffer[];
  harvestRecords: HarvestRecord[];
  chatMessages: ChatMessage[];
}

const createEmptyUserDataset = (): WorkspaceDataset => ({
  onboardingComplete: false,
  profile: {
    name: '',
    contact: '',
    district: 'Patna',
    state: 'Bihar',
    preferredLanguage: 'en',
    consentLocalStorage: true,
  },
  farmPlan: {
    landSize: 2,
    landUnit: 'acres',
    crop: 'Wheat',
    season: 'Rabi',
    irrigation: 'Tubewell',
    availableBudget: 25000,
    estimatedRemainingExpenses: 6000,
    expectedYieldPerAcre: 12,
    expectedSellingPrice: 2300,
    expectedHarvestDate: '2027-04-20',
    expectedPaymentDate: '2027-05-15',
    householdExpenses: 5000,
    loanRepayments: 0,
    emergencyReserve: 0,
  },
  goals: [],
  expenses: [],
  buyerOffers: [],
  harvestRecords: [],
  chatMessages: [],
});

const createDemoDataset = (): WorkspaceDataset => ({
  onboardingComplete: true,
  profile: { ...DEMO_PROFILE },
  farmPlan: { ...DEMO_FARM_PLAN },
  goals: DEMO_GOALS.map((g) => ({ ...g })),
  expenses: DEMO_EXPENSES.map((e) => ({ ...e })),
  buyerOffers: DEMO_BUYER_OFFERS.map((b) => ({ ...b })),
  harvestRecords: DEMO_HARVEST_RECORDS.map((h) => ({ ...h })),
  chatMessages: [],
});

interface AppState {
  sessionMode: SessionMode;
  demoData: WorkspaceDataset;
  userData: WorkspaceDataset;

  // Session actions
  enterDemoMode: () => void;
  loginUserSession: (identifier: string) => void;
  signupUserSession: (name: string, contact?: string) => void;
  logout: () => void;
  resetDemoData: () => void;
  clearUserData: () => void;

  // Onboarding & Profile
  completeOnboarding: (payload: {
    profile?: Partial<FarmerProfile>;
    farmPlan: FarmPlan;
    goal?: Omit<SapnaGoal, 'id' | 'createdAt' | 'isArchived'> | null;
  }) => void;
  updateProfile: (updates: Partial<FarmerProfile>) => void;
  updateFarmPlan: (updates: Partial<FarmPlan>) => void;

  // Goals (My Sapna)
  addGoal: (goal: Omit<SapnaGoal, 'id' | 'createdAt' | 'isArchived'>) => void;
  updateGoal: (id: string, updates: Partial<SapnaGoal>) => void;
  deleteGoal: (id: string) => void;
  setPrimaryGoal: (id: string) => void;
  addSavingsToGoal: (id: string, amount: number) => void;

  // Expenses (Digital Khata)
  addExpense: (expense: Omit<KhataExpense, 'id' | 'createdAt'>) => void;
  updateExpense: (id: string, updates: Partial<KhataExpense>) => void;
  deleteExpense: (id: string) => void;

  // Buyer Offers
  addBuyerOffer: (offer: Omit<BuyerOffer, 'id'>) => void;
  updateBuyerOffer: (id: string, updates: Partial<BuyerOffer>) => void;
  deleteBuyerOffer: (id: string) => void;

  // Harvest Journey
  addHarvestRecord: (record: Omit<HarvestRecord, 'id'>) => void;
  deleteHarvestRecord: (id: string) => void;

  // AI Saathi Preview Chat
  addChatMessage: (msg: Omit<ChatMessage, 'id' | 'timestamp'>) => void;
  clearChatMessages: () => void;
}

function updateActiveDataset(
  state: AppState,
  updater: (current: WorkspaceDataset) => WorkspaceDataset
): Partial<AppState> {
  if (state.sessionMode === 'demo') {
    return { demoData: updater(state.demoData) };
  }
  return { userData: updater(state.userData) };
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      sessionMode: 'none',
      demoData: createDemoDataset(),
      userData: createEmptyUserDataset(),

      enterDemoMode: () =>
        set(() => ({
          sessionMode: 'demo',
        })),

      loginUserSession: (identifier) =>
        set((state) => ({
          sessionMode: 'user',
          userData: {
            ...state.userData,
            profile: {
              ...state.userData.profile,
              name: state.userData.profile.name || 'Farmer',
              contact: state.userData.profile.contact || identifier,
            },
          },
        })),

      signupUserSession: (name, contact) =>
        set((state) => ({
          sessionMode: 'user',
          userData: {
            ...state.userData,
            onboardingComplete: false,
            profile: {
              ...state.userData.profile,
              name: name.trim(),
              contact: contact?.trim() || '',
              consentLocalStorage: true,
            },
          },
        })),

      logout: () =>
        set(() => ({
          sessionMode: 'none',
        })),

      resetDemoData: () =>
        set(() => ({
          demoData: createDemoDataset(),
        })),

      clearUserData: () =>
        set(() => ({
          sessionMode: 'none',
          userData: createEmptyUserDataset(),
        })),

      completeOnboarding: ({ profile, farmPlan, goal }) =>
        set((state) =>
          updateActiveDataset(state, (current) => {
            const nextGoals = goal
              ? [
                  {
                    ...goal,
                    id: `goal-${Date.now()}`,
                    createdAt: new Date().toISOString(),
                    isArchived: false,
                    isPrimary: true,
                  },
                  ...current.goals.map((g) => ({ ...g, isPrimary: false })),
                ]
              : current.goals;

            return {
              ...current,
              onboardingComplete: true,
              profile: { ...current.profile, ...profile },
              farmPlan: { ...farmPlan },
              goals: nextGoals,
            };
          })
        ),

      updateProfile: (updates) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            profile: { ...current.profile, ...updates },
          }))
        ),

      updateFarmPlan: (updates) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            farmPlan: { ...current.farmPlan, ...updates },
          }))
        ),

      addGoal: (goal) =>
        set((state) =>
          updateActiveDataset(state, (current) => {
            const shouldBePrimary = goal.isPrimary || current.goals.length === 0;
            const existing = shouldBePrimary
              ? current.goals.map((g) => ({ ...g, isPrimary: false }))
              : current.goals;
            return {
              ...current,
              goals: [
                {
                  ...goal,
                  id: `goal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                  isPrimary: shouldBePrimary,
                  isArchived: false,
                  createdAt: new Date().toISOString(),
                },
                ...existing,
              ],
            };
          })
        ),

      updateGoal: (id, updates) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            goals: current.goals.map((g) => (g.id === id ? { ...g, ...updates } : g)),
          }))
        ),

      deleteGoal: (id) =>
        set((state) =>
          updateActiveDataset(state, (current) => {
            const remaining = current.goals.filter((g) => g.id !== id);
            if (remaining.length > 0 && !remaining.some((g) => g.isPrimary)) {
              remaining[0] = { ...remaining[0], isPrimary: true };
            }
            return { ...current, goals: remaining };
          })
        ),

      setPrimaryGoal: (id) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            goals: current.goals.map((g) => ({ ...g, isPrimary: g.id === id })),
          }))
        ),

      addSavingsToGoal: (id, amount) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            goals: current.goals.map((g) =>
              g.id === id
                ? { ...g, actualSavings: Math.max(0, g.actualSavings + amount) }
                : g
            ),
          }))
        ),

      addExpense: (expense) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            expenses: [
              {
                ...expense,
                id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                createdAt: new Date().toISOString(),
              },
              ...current.expenses,
            ],
          }))
        ),

      updateExpense: (id, updates) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            expenses: current.expenses.map((e) =>
              e.id === id ? { ...e, ...updates } : e
            ),
          }))
        ),

      deleteExpense: (id) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            expenses: current.expenses.filter((e) => e.id !== id),
          }))
        ),

      addBuyerOffer: (offer) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            buyerOffers: [
              ...current.buyerOffers,
              {
                ...offer,
                id: `buyer-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              },
            ],
          }))
        ),

      updateBuyerOffer: (id, updates) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            buyerOffers: current.buyerOffers.map((b) =>
              b.id === id ? { ...b, ...updates } : b
            ),
          }))
        ),

      deleteBuyerOffer: (id) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            buyerOffers: current.buyerOffers.filter((b) => b.id !== id),
          }))
        ),

      addHarvestRecord: (record) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            harvestRecords: [
              {
                ...record,
                id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              },
              ...current.harvestRecords,
            ],
          }))
        ),

      deleteHarvestRecord: (id) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            harvestRecords: current.harvestRecords.filter((h) => h.id !== id),
          }))
        ),

      addChatMessage: (msg) =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            chatMessages: [
              ...current.chatMessages,
              {
                ...msg,
                id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                timestamp: new Date().toISOString(),
              },
            ],
          }))
        ),

      clearChatMessages: () =>
        set((state) =>
          updateActiveDataset(state, (current) => ({
            ...current,
            chatMessages: [],
          }))
        ),
    }),
    {
      name: 'fasalsapna-storage-v1',
    }
  )
);

export function useActiveDataset(): WorkspaceDataset {
  const sessionMode = useAppStore((s) => s.sessionMode);
  const demoData = useAppStore((s) => s.demoData);
  const userData = useAppStore((s) => s.userData);
  return sessionMode === 'demo' ? demoData : userData;
}
