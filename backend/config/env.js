import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test';

export const env = {
  PORT: Number(process.env.PORT) || 5000,
  NODE_ENV: process.env.NODE_ENV || 'development',
  IS_PROD: process.env.NODE_ENV === 'production',
  IS_TEST: isTest,
  MONGODB_URI: process.env.MONGODB_URI || '',
  JWT_SECRET:
    process.env.JWT_SECRET ||
    (isTest ? 'test-jwt-secret-fasalsapna-at-least-32-chars' : ''),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '1d',
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
};

export function validateEnv() {
  const missing = [];
  if (!env.IS_TEST && !env.MONGODB_URI) {
    missing.push('MONGODB_URI');
  }
  if (!env.JWT_SECRET || env.JWT_SECRET.length < 16) {
    missing.push('JWT_SECRET (at least 16 characters)');
  }
  if (missing.length > 0) {
    throw new Error(
      `Missing or invalid required environment variables: ${missing.join(', ')}`
    );
  }
}
