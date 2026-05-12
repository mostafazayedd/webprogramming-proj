// ============================================================
//  routes/auth.routes.js
// ============================================================
import { Router } from 'express';
import { body }   from 'express-validator';

import { register, login, getMe } from '../controllers/auth.controller.js';
import { protect }                from '../middleware/auth.middleware.js';
import { validate }               from '../middleware/validate.middleware.js';

const router = Router();

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
    body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
    body('password')
      .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@#$%^&*!?]).{12,}$/)
      .withMessage('Password must contain uppercase, lowercase, number, symbol, and 12+ chars'),
    body('shippingAddress.phone')
      .trim()
      .isLength({ min: 6 })
      .withMessage('Phone must be at least 6 characters'),
    body('shippingAddress.city')
      .trim()
      .isLength({ min: 2 })
      .withMessage('City must be at least 2 characters'),
    body('shippingAddress.address')
      .trim()
      .isLength({ min: 4 })
      .withMessage('Address must be at least 4 characters'),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail().withMessage('Enter a valid email address'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// GET /api/auth/me  (protected)
router.get('/me', protect, getMe);

export default router;
