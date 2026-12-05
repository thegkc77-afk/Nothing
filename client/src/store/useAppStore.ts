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
import {
  toFrontendExpenseCategory,
  cacheUserDashboardSnapshot,
  clearUserCacheOnLogout,
} from '../services/offlineSyncService';

export interface WorkspaceDataset {
  userId?: string;
  activeSeasonId?: string;
  onboardingComplete: boolean;
  profile: FarmerProfile;
  farmPlan: FarmPlan;
  goals: SapnaGoal[];
  expenses: KhataExpense[];
  buyerOffers: BuyerOffer[];
  harvestRecords: HarvestRecord[];
  chatMessages: ChatMessage[];
  latestAIPlan?: Record<string, unknown> | null;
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
  latestAIPlan: null,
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
  latestAIPlan: null,
});

interface AppState {
  sessionMode: SessionMode;
  pendingSyncCount: number;
  demoData: WorkspaceDataset;
  userData: WorkspaceDataset;

  // Session actions
  enterDemoMode: () => void;
  setAuthenticatedUser: (user: {
    _id: string;
    name: string;
    email?: string;
    phone?: string;
    onboardingCompleted: boolean;
  }) => void;
  hydrateFromDashboard: (payload: Record<string, unknown>) => void;
  setPendingSyncCount: (count: number) => void;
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
  addExpense: (expense: Omit<KhataExpense, 'id' | 'createdAt'> & { id?: string }) => void;
  updateExpense: (id: string, updates: Partial<KhataExpense>) => void;
  deleteExpense: (id: string) => void;

  // Buyer Offers
  addBuyerOffer: (offer: Omit<BuyerOffer, 'id'>) => void;
  updateBuyerOffer: (id: string, updates: Partial<BuyerOffer>) => void;
  deleteBuyerOffer: (id: string) => void;

  // Harvest Journey
  addHarvestRecord: (record: Omit<HarvestRecord, 'id'>) => void;
  deleteHarvestRecord: (id: string) => void;

  // AI Saathi Chat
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
    (set, get) => ({
      sessionMode: 'none',
      pendingSyncCount: 0,
      demoData: createDemoDataset(),
      userData: createEmptyUserDataset(),

      enterDemoMode: () =>
        set(() => ({
          sessionMode: 'demo',
        })),

      setAuthenticatedUser: (user) =>
        set((state) => ({
          sessionMode: 'user',
          userData: {
            ...state.userData,
            userId: user._id,
            onboardingComplete: user.onboardingCompleted,
            profile: {
              ...state.userData.profile,
              name: user.name,
              contact: user.email || user.phone || '',
            },
          },
        })),

      setPendingSyncCount: (count) => set(() => ({ pendingSyncCount: count })),

      hydrateFromDashboard: (payload) =>
        set((state) => {
          const profileDoc = payload.profile as Record<string, unknown> | null;
          const seasonDoc = payload.activeSeason as Record<string, unknown> | null;
          const goalsList = (payload.goals as Record<string, unknown>[]) || [];
          const expensesList = (payload.recentExpenses as Record<string, unknown>[]) || [];
          const buyersList = (payload.buyerOffers as Record<string, unknown>[]) || [];
          const harvestsList = (payload.harvestRecords as Record<string, unknown>[]) || [];
          const latestAIPlan = (payload.latestAIPlan as Record<string, unknown>) || null;

          const nextUserData: WorkspaceDataset = {
            ...state.userData,
            activeSeasonId: seasonDoc ? String(seasonDoc._id) : state.userData.activeSeasonId,
            onboardingComplete: Boolean(profileDoc && seasonDoc) || state.userData.onboardingComplete,
            profile: profileDoc
              ? {
                  name: String(profileDoc.preferredName || state.userData.profile.name),
                  contact: state.userData.profile.contact,
                  district: String(profileDoc.district || 'Patna'),
                  state: String(profileDoc.state || 'Bihar'),
                  preferredLanguage:
                    (profileDoc.preferredLanguage as 'en' | 'hi') || 'en',
                  consentLocalStorage: true,
                }
              : state.userData.profile,
            farmPlan: seasonDoc
              ? {
                  landSize: Number(
                    profileDoc?.landArea ?? seasonDoc.landAreaAcres ?? state.userData.farmPlan.landSize
                  ),
                  landUnit:
                    (profileDoc?.landUnit as 'acres' | 'bigha' | 'hectares') || 'acres',
                  crop: String(seasonDoc.cropName || 'Wheat'),
                  season: (seasonDoc.seasonName as 'Rabi' | 'Kharif' | 'Zaid') || 'Rabi',
                  irrigation:
                    (profileDoc?.irrigationType as FarmPlan['irrigation']) || 'Tubewell',
                  availableBudget: Number(seasonDoc.cultivationBudget ?? 0),
                  estimatedRemainingExpenses: Number(
                    seasonDoc.estimatedRemainingExpenses ?? 0
                  ),
                  expectedYieldPerAcre: Number(seasonDoc.expectedYieldPerAcre ?? 0),
                  expectedSellingPrice: Number(seasonDoc.expectedPricePerQuintal ?? 0),
                  expectedHarvestDate: String(seasonDoc.expectedHarvestDate || ''),
                  expectedPaymentDate: String(seasonDoc.expectedPaymentDate || ''),
                  householdExpenses: Number(seasonDoc.householdExpenses ?? 0),
                  loanRepayments: Number(seasonDoc.loanRepayment ?? 0),
                  emergencyReserve: Number(seasonDoc.emergencyReserve ?? 0),
                }
              : state.userData.farmPlan,
            goals: goalsList.map((g) => ({
              id: String(g._id),
              title: String(g.title),
              category:
                g.category === 'family-savings'
                  ? 'savings'
                  : (g.category as SapnaGoal['category']),
              targetAmount: Number(g.targetAmount ?? 0),
              actualSavings: Number(g.actualSavings ?? 0),
              deadline: String(g.deadline || ''),
              notes: g.notes ? String(g.notes) : '',
              isPrimary: Boolean(g.isPrimary),
              isArchived: g.status === 'archived',
              createdAt: String(g.createdAt || new Date().toISOString()),
            })),
            expenses: expensesList.map((e) => ({
              id: String(e._id),
              category: toFrontendExpenseCategory(String(e.category)),
              amount: Number(e.amount ?? 0),
              date: String(e.expenseDate || ''),
              note: String(e.description || ''),
              createdAt: String(e.createdAt || new Date().toISOString()),
            })),
            buyerOffers: buyersList.map((b) => ({
              id: String(b._id),
              buyerName: String(b.buyerName),
              pricePerQuintal: Number(b.pricePerQuintal ?? 0),
              quantityQuintals: Number(b.quantityQuintals ?? 0),
              transportCost: Number(b.transportationCost ?? 0),
              otherSellingExpenses:
                Number(b.handlingCost ?? 0) + Number(b.otherSellingExpenses ?? 0),
              expectedPaymentDate: String(b.expectedPaymentDate || ''),
              notes: b.paymentTerms ? String(b.paymentTerms) : undefined,
            })),
            harvestRecords: harvestsList.map((h) => ({
              id: String(h._id),
              seasonLabel: String(h.seasonLabel || 'Season'),
              crop: String(h.cropName || 'Crop'),
              actualYieldQuintals: Number(h.actualYield ?? 0),
              actualSalesRevenue: Math.round(
                Number(h.soldQuantity ?? 0) * Number(h.actualSellingPrice ?? 0)
              ),
              actualPaymentsReceived: Number(h.paymentReceived ?? 0),
              actualSavingsAdded: Number(h.actualGoalContribution ?? 0),
              completedGoalTitle: h.completedGoalTitle
                ? String(h.completedGoalTitle)
                : undefined,
              recordedDate: String(h.saleDate || h.paymentDate || '').slice(0, 10),
              notes: h.notes ? String(h.notes) : undefined,
            })),
            latestAIPlan,
          };

          if (nextUserData.userId) {
            cacheUserDashboardSnapshot(nextUserData.userId, nextUserData);
          }

          return { userData: nextUserData };
        }),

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

      logout: () => {
        const uid = get().userData.userId;
        if (uid) {
          clearUserCacheOnLogout(uid);
        }
        set(() => ({
          sessionMode: 'none',
          userData: createEmptyUserDataset(),
        }));
      },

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
                id: expense.id || `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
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
