// ============================================================
//  routes/order.routes.js
// ============================================================
import { Router } from 'express';
import { body }   from 'express-validator';

import {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  getOrderStats,
} from '../controllers/order.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import { validate }           from '../middleware/validate.middleware.js';

const router = Router();

// All order routes require authentication
router.use(protect);

// POST /api/orders           create order
router.post(
  '/',
  [
    body('items').isArray({ min: 1 }).withMessage('Order must have at least one item'),
    body('items.*.book').isMongoId().withMessage('Book id must be a valid ObjectId'),
    body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
    body('shippingAddress.fullName').notEmpty().withMessage('Full name is required'),
    body('shippingAddress.phone').notEmpty().withMessage('Phone is required'),
    body('shippingAddress.city').notEmpty().withMessage('City is required'),
    body('shippingAddress.address').notEmpty().withMessage('Address is required'),
    body('shippingMethod')
      .optional()
      .isIn(['standard', 'express'])
      .withMessage('Invalid shipping method'),
    body('paymentMethod').optional().isIn(['card', 'cash']).withMessage('Invalid payment method'),
  ],
  validate,
  createOrder
);

// GET /api/orders/my         current user's orders
router.get('/my', getMyOrders);

// GET /api/orders/stats      admin: statistics
router.get('/stats', adminOnly, getOrderStats);

// GET /api/orders            admin: all orders
router.get('/', adminOnly, getAllOrders);

// GET    /api/orders/:id     user (own) or admin
// PATCH  /api/orders/:id/status  admin only
router.get('/:id', getOrderById);
router.patch(
  '/:id/status',
  adminOnly,
  [body('status').isIn(['pending', 'confirmed', 'shipped', 'delivered', 'cancelled']).withMessage('Invalid status')],
  validate,
  updateOrderStatus
);

export default router;
