import { sendError } from '../utils/apiResponse.js';

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      const msg = firstIssue
        ? `${firstIssue.path.join('.') || 'input'}: ${firstIssue.message}`
        : 'Invalid request body.';
      return sendError(res, 400, msg, 'VALIDATION_ERROR', parsed.error.issues);
    }
    req.body = parsed.data;
    return next();
  };
}
