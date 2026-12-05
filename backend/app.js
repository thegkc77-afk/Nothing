import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { isDatabaseConnected } from './config/db.js';
import { generalRateLimiter } from './middleware/rateLimiter.js';
import { requireAuth } from './middleware/auth.js';
import { validateBody } from './middleware/validate.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';
import { syncExpensesSchema } from './validators/schemas.js';
import { syncOfflineExpenses } from './controllers/expenseController.js';
import { sendSuccess } from './utils/apiResponse.js';

import authRoutes from './routes/authRoutes.js';
import farmerRoutes from './routes/farmerRoutes.js';
import seasonRoutes from './routes/seasonRoutes.js';
import goalRoutes from './routes/goalRoutes.js';
import expenseRoutes from './routes/expenseRoutes.js';
import plannerRoutes from './routes/plannerRoutes.js';
import simulatorRoutes from './routes/simulatorRoutes.js';
import buyerRoutes from './routes/buyerRoutes.js';
import aiRoutes from './routes/aiRoutes.js';
import harvestRoutes from './routes/harvestRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.use(helmet());

  const allowedOrigins = env.CLIENT_URL.split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        // Allow same-origin / server-to-server / Postman requests with no Origin header
        if (!origin) return callback(null, true);
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (allowedOrigins.includes(normalizedOrigin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS policy'));
      },
      credentials: true,
    })
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(cookieParser());
  app.use(generalRateLimiter);

  // Root & Health check
  app.get('/', (_req, res) => {
    return sendSuccess(res, 200, 'FasalSapna API is running', {
      health: '/api/health',
    });
  });

  app.get('/api/health', (_req, res) => {
    const dbConnected = isDatabaseConnected();
    return sendSuccess(res, dbConnected ? 200 : 503, 'FasalSapna API health check', {
      status: dbConnected ? 'ok' : 'degraded',
      database: dbConnected ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  });

  // Core API routes
  app.use('/api/auth', authRoutes);
  app.use('/api/farmers', farmerRoutes);
  app.use('/api/seasons', seasonRoutes);
  app.use('/api/goals', goalRoutes);
  app.use('/api/expenses', expenseRoutes);
  app.post(
    '/api/sync/expenses',
    requireAuth,
    validateBody(syncExpensesSchema),
    syncOfflineExpenses
  );
  app.use('/api/planner', plannerRoutes);
  app.use('/api/simulator', simulatorRoutes);
  app.use('/api/buyers', buyerRoutes);
  app.use('/api/ai', aiRoutes);
  app.use('/api/harvests', harvestRoutes);
  app.use('/api/dashboard', dashboardRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
