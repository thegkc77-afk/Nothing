import { z } from 'zod';

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, 'Name is required').max(120),
    email: z.string().trim().email('Invalid email address').optional().or(z.literal('')),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-\s]{7,20}$/, 'Invalid phone number')
      .optional()
      .or(z.literal('')),
    password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  })
  .refine((d) => Boolean(d.email?.trim() || d.phone?.trim()), {
    message: 'Please provide an email address or phone number.',
    path: ['email'],
  });

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Email or phone is required'),
  password: z.string().min(1, 'Password is required'),
});

export const updateAuthProfileSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  phone: z.string().trim().min(7).max(20).optional().or(z.literal('')),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(128),
});

export const farmerProfileBaseSchema = z.object({
  preferredName: z.string().trim().min(1).max(120),
  state: z.string().trim().min(1).max(80).default('Bihar'),
  district: z.string().trim().min(1).max(80),
  village: z.string().trim().max(120).optional(),
  landArea: z.number().positive('Land area must be greater than zero'),
  landUnit: z.enum(['acres', 'hectares', 'bigha']).default('acres'),
  bighaConversionFactor: z.number().positive().max(5).optional(),
  irrigationType: z
    .enum(['Canal', 'Tubewell', 'Rainfed', 'Drip / Sprinkler', 'Mixed'])
    .default('Tubewell'),
  preferredLanguage: z.enum(['en', 'hi']).default('en'),
});

export const farmerProfileSchema = farmerProfileBaseSchema.refine(
  (d) =>
    d.landUnit !== 'bigha' ||
    (typeof d.bighaConversionFactor === 'number' && d.bighaConversionFactor > 0),
  {
    message: 'Please provide an explicit local conversion factor (acres per bigha).',
    path: ['bighaConversionFactor'],
  }
);

export const farmerProfilePatchSchema = farmerProfileBaseSchema.partial();

export const seasonCreateSchema = z.object({
  cropName: z.string().trim().min(1).max(100),
  seasonName: z.string().trim().min(1).max(60),
  landAreaAcres: z.number().positive().optional(),
  sowingDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  expectedHarvestDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  expectedPaymentDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  cultivationBudget: z.number().min(0).default(0),
  estimatedRemainingExpenses: z.number().min(0).default(0),
  expectedYieldPerAcre: z.number().min(0).default(0),
  expectedPricePerQuintal: z.number().min(0).default(0),
  householdExpenses: z.number().min(0).default(0),
  loanRepayment: z.number().min(0).default(0),
  emergencyReserve: z.number().min(0).default(0),
  status: z.enum(['planned', 'active', 'harvested', 'completed']).default('active'),
});

export const seasonUpdateSchema = seasonCreateSchema.partial();

export const goalCreateSchema = z.object({
  seasonId: z.string().trim().optional(),
  title: z.string().trim().min(1).max(140),
  category: z
    .enum(['education', 'home', 'loan', 'family-savings', 'equipment', 'custom'])
    .default('education'),
  targetAmount: z.number().min(0),
  actualSavings: z.number().min(0).default(0),
  deadline: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  notes: z.string().trim().max(400).optional(),
  isPrimary: z.boolean().optional(),
});

export const goalUpdateSchema = goalCreateSchema.partial();

export const goalSavingsSchema = z.object({
  amount: z.number().positive('Savings amount must be greater than zero'),
  clientMutationId: z.string().trim().max(100).optional(),
});

export const expenseCreateSchema = z.object({
  seasonId: z.string().trim().optional(),
  category: z.enum([
    'seeds',
    'fertilisers',
    'irrigation',
    'labour',
    'machinery',
    'transportation',
    'crop-protection',
    'storage',
    'other',
  ]),
  amount: z.number().positive('Expense amount must be greater than zero'),
  description: z.string().trim().max(300).optional().default(''),
  expenseDate: z.string().regex(isoDateRegex, 'Invalid expense date (YYYY-MM-DD)'),
  clientMutationId: z.string().trim().max(120).optional(),
  reduceRemainingEstimateBy: z.number().min(0).optional(),
});

export const expenseUpdateSchema = expenseCreateSchema.partial();

export const syncExpensesSchema = z.object({
  expenses: z.array(expenseCreateSchema).max(100),
});

export const buyerOfferSchema = z.object({
  seasonId: z.string().trim().optional(),
  buyerName: z.string().trim().min(1).max(140),
  pricePerQuintal: z.number().min(0),
  quantityQuintals: z.number().positive(),
  transportationCost: z.number().min(0).default(0),
  handlingCost: z.number().min(0).default(0),
  otherSellingExpenses: z.number().min(0).default(0),
  expectedPaymentDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  paymentTerms: z.string().trim().max(300).optional(),
});

export const buyerOfferUpdateSchema = buyerOfferSchema.partial();

export const simulatorInputSchema = z.object({
  seasonId: z.string().trim().optional(),
  expectedYieldPerAcre: z.number().min(0).optional(),
  expectedTotalYield: z.number().min(0).optional(),
  expectedPricePerQuintal: z.number().min(0).optional(),
  estimatedRemainingExpenses: z.number().min(0).optional(),
  actualExpenses: z.number().min(0).optional(),
  householdExpenses: z.number().min(0).optional(),
  loanRepayment: z.number().min(0).optional(),
  emergencyReserve: z.number().min(0).optional(),
  expectedPaymentDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
});

export const harvestCreateSchema = z.object({
  seasonId: z.string().trim().optional(),
  seasonLabel: z.string().trim().max(100).optional(),
  cropName: z.string().trim().max(100).optional(),
  actualYield: z.number().min(0),
  soldQuantity: z.number().min(0).default(0),
  actualSellingPrice: z.number().min(0).default(0),
  actualSellingExpenses: z.number().min(0).default(0),
  saleDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  paymentReceived: z.number().min(0).default(0),
  paymentDate: z.string().regex(isoDateRegex).optional().or(z.literal('')),
  actualGoalContribution: z.number().min(0).default(0),
  completedGoalTitle: z.string().trim().max(140).optional(),
  notes: z.string().trim().max(400).optional(),
});

export const harvestUpdateSchema = harvestCreateSchema.partial();

export const aiChatSchema = z.object({
  seasonId: z.string().trim().optional(),
  question: z.string().trim().min(1, 'Question is required').max(600),
});
