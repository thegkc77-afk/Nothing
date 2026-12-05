import { env } from '../config/env.js';
import { sendError } from '../utils/apiResponse.js';

export function notFoundHandler(req, res) {
  return sendError(res, 404, `Route not found: ${req.method} ${req.originalUrl}`, 'NOT_FOUND');
}

export function errorHandler(err, _req, res, _next) {
  if (!env.IS_TEST) {
    console.error('[Error]', err.message);
  }

  // Mongoose duplicate key error
  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    return sendError(
      res,
      409,
      `A record with this ${field} already exists.`,
      'DUPLICATE_RESOURCE'
    );
  }

  // Mongoose invalid ObjectId
  if (err?.name === 'CastError') {
    return sendError(res, 400, 'Invalid resource identifier.', 'INVALID_ID');
  }

  // Mongoose validation error
  if (err?.name === 'ValidationError') {
    return sendError(res, 400, err.message, 'VALIDATION_ERROR');
  }

  if (err?.statusCode) {
    return sendError(res, err.statusCode, err.message, err.code || 'APP_ERROR', err.details);
  }

  return sendError(
    res,
    500,
    env.IS_PROD ? 'An unexpected server error occurred.' : err.message || 'Server error',
    'INTERNAL_ERROR'
  );
}
