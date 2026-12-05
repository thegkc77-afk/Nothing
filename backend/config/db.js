import mongoose from 'mongoose';
import { env } from './env.js';

export async function connectDatabase(uri = env.MONGODB_URI) {
  if (!uri) {
    throw new Error('MONGODB_URI is not configured.');
  }

  mongoose.set('strictQuery', true);

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    if (!env.IS_TEST) {
      console.warn('[MongoDB] Disconnected.');
    }
  });

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });

  if (!env.IS_TEST) {
    console.log(`[MongoDB] Connected to database: ${mongoose.connection.name}`);
  }
}

export async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    if (!env.IS_TEST) {
      console.log('[MongoDB] Disconnected cleanly.');
    }
  }
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1;
}
