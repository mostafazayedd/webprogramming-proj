// ============================================================
//  middleware/validate.middleware.js  express-validator helper
// ============================================================
import { validationResult } from 'express-validator';

/**
  Run after express-validator chains.
  Returns 400 with the first validation error if any exist.
 */
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
}
