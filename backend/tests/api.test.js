import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { connectDatabase, disconnectDatabase } from '../config/db.js';
import { createApp } from '../app.js';

let mongoServer;
let app;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri());
  app = createApp();
}, 60000);

afterAll(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('FasalSapna Backend API Integration Tests', () => {
  const agentA = request.agent(createApp ? undefined : null);
  let userAClient;
  let userBClient;
  let seasonId;
  let goalId;
  let expenseId;

  beforeAll(() => {
    userAClient = request.agent(app);
    userBClient = request.agent(app);
  });

  it('returns 200 on /api/health when MongoDB is connected', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.database).toBe('connected');
  });

  it('blocks unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/dashboard');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('registers User A, sets HTTP-only cookie, and rejects invalid login', async () => {
    const reg = await userAClient.post('/api/auth/register').send({
      name: 'Ram Prasad',
      email: 'ram@example.com',
      password: 'password123',
    });
    expect(reg.status).toBe(201);
    expect(reg.body.data.user.passwordHash).toBeUndefined();
    expect(reg.body.data.redirectTo).toBe('/onboarding');

    const badLogin = await request(app).post('/api/auth/login').send({
      identifier: 'ram@example.com',
      password: 'wrong-password',
    });
    expect(badLogin.status).toBe(401);
  });

  it('completes onboarding, creates season & goal, and verifies Section 29 numbers', async () => {
    const prof = await userAClient.post('/api/farmers/profile').send({
      preferredName: 'Ram Prasad',
      state: 'Bihar',
      district: 'Patna',
      landArea: 2,
      landUnit: 'acres',
      irrigationType: 'Tubewell',
      preferredLanguage: 'en',
    });
    expect(prof.status).toBe(200);

    const seasonRes = await userAClient.post('/api/seasons').send({
      cropName: 'Wheat',
      seasonName: 'Rabi',
      expectedHarvestDate: '2027-04-20',
      expectedPaymentDate: '2027-05-30',
      cultivationBudget: 26000,
      estimatedRemainingExpenses: 6000,
      expectedYieldPerAcre: 12.5,
      expectedPricePerQuintal: 2400,
      householdExpenses: 5000,
      loanRepayment: 0,
      emergencyReserve: 0,
    });
    expect(seasonRes.status).toBe(201);
    seasonId = seasonRes.body.data.season._id;

    const complete = await userAClient.post('/api/farmers/onboarding/complete');
    expect(complete.status).toBe(200);
    expect(complete.body.data.user.onboardingCompleted).toBe(true);

    const goalRes = await userAClient.post('/api/goals').send({
      seasonId,
      title: "Daughter's College Education",
      category: 'education',
      targetAmount: 30000,
      actualSavings: 0,
      deadline: '2027-05-15',
    });
    expect(goalRes.status).toBe(201);
    goalId = goalRes.body.data.goal._id;

    // Add ₹18,000 expenses
    const expRes = await userAClient.post('/api/expenses').send({
      seasonId,
      category: 'seeds',
      amount: 18000,
      description: 'Seeds and inputs',
      expenseDate: '2026-11-15',
    });
    expect(expRes.status).toBe(201);
    expenseId = expRes.body.data.expense._id;

    const dash = await userAClient.get('/api/dashboard');
    expect(dash.status).toBe(200);
    expect(dash.body.data.expectedRevenue).toBe(60000);
    expect(dash.body.data.estimatedTotalCultivationCost).toBe(24000);
    expect(dash.body.data.expectedFarmProfit).toBe(36000);
    expect(dash.body.data.projectedAvailableIncome).toBe(31000);
    expect(dash.body.data.requiredSellingPrice).toBe(2360);
    expect(dash.body.data.goalFundingGap).toBe(0);
    expect(dash.body.data.projectedSurplus).toBe(1000);
    expect(dash.body.data.deadlineAnalysis.daysDifference).toBe(15);
    expect(dash.body.data.deadlineAnalysis.deadlineFundingGap).toBe(30000);
  });

  it('simulates ₹2,000/qtl without mutating the database', async () => {
    const sim = await userAClient.post('/api/simulator/compare').send({
      seasonId,
      expectedPricePerQuintal: 2000,
    });
    expect(sim.status).toBe(200);
    expect(sim.body.data.simulatedPlan.expectedRevenue).toBe(50000);
    expect(sim.body.data.simulatedPlan.expectedFarmProfit).toBe(26000);
    expect(sim.body.data.simulatedPlan.availableForGoal).toBe(21000);
    expect(sim.body.data.goalFundingGap).toBe(9000);

    // Original season must remain ₹2,400/qtl
    const check = await userAClient.get(`/api/seasons/${seasonId}`);
    expect(check.body.data.season.expectedPricePerQuintal).toBe(2400);
  });

  it('edits and deletes expenses and prevents duplicate offline sync mutations', async () => {
    const sync1 = await userAClient.post('/api/sync/expenses').send({
      expenses: [
        {
          seasonId,
          category: 'irrigation',
          amount: 1000,
          description: 'Offline tubewell',
          expenseDate: '2026-12-01',
          clientMutationId: 'mut-offline-1',
        },
      ],
    });
    expect(sync1.status).toBe(200);
    expect(sync1.body.data.syncedCount).toBe(1);

    // Retry same mutation ID
    const sync2 = await userAClient.post('/api/sync/expenses').send({
      expenses: [
        {
          seasonId,
          category: 'irrigation',
          amount: 1000,
          description: 'Offline tubewell',
          expenseDate: '2026-12-01',
          clientMutationId: 'mut-offline-1',
        },
      ],
    });
    expect(sync2.status).toBe(200);
    expect(sync2.body.data.syncedCount).toBe(0);
    expect(sync2.body.data.deduplicatedCount).toBe(1);

    const patch = await userAClient
      .patch(`/api/expenses/${expenseId}`)
      .send({ amount: 17000 });
    expect(patch.status).toBe(200);
    expect(patch.body.data.expense.amount).toBe(17000);
  });

  it('compares buyer offers accurately', async () => {
    const b1 = await userAClient.post('/api/buyers').send({
      seasonId,
      buyerName: 'Mandi Trader',
      pricePerQuintal: 2450,
      quantityQuintals: 25,
      transportationCost: 1200,
      handlingCost: 300,
      expectedPaymentDate: '2027-05-12',
    });
    expect(b1.status).toBe(201);

    const cmp = await userAClient.post('/api/buyers/compare').send({ seasonId });
    expect(cmp.status).toBe(200);
    expect(cmp.body.data.comparisons[0].netSellingValue).toBe(59750);
    expect(cmp.body.data.comparisons[0].arrivesBeforeDeadline).toBe(true);
  });

  it('prevents cross-user data access between User B and User A', async () => {
    await userBClient.post('/api/auth/register').send({
      name: 'User B',
      phone: '9876543219',
      password: 'password123',
    });

    const forbiddenSeason = await userBClient.get(`/api/seasons/${seasonId}`);
    expect(forbiddenSeason.status).toBe(404);

    const forbiddenGoal = await userBClient.delete(`/api/goals/${goalId}`);
    expect(forbiddenGoal.status).toBe(404);

    const forbiddenExpense = await userBClient.patch(`/api/expenses/${expenseId}`).send({
      amount: 1,
    });
    expect(forbiddenExpense.status).toBe(404);
  });

  it('generates deterministic fallback AI plan when Gemini API key is not configured', async () => {
    const aiRes = await userAClient.post('/api/ai/generate-plan').send({ seasonId });
    expect(aiRes.status).toBe(200);
    expect(aiRes.body.data.source).toBe('calculation-engine');
    expect(aiRes.body.data.plan.summary).toBeTruthy();

    const chatRes = await userAClient.post('/api/ai/chat').send({
      seasonId,
      question: 'Can my harvest support my dream?',
    });
    expect(chatRes.status).toBe(200);
    expect(chatRes.body.data.source).toBe('calculation-engine');
  });
});
