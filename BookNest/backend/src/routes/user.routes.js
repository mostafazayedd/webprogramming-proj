// ============================================================
//  routes/user.routes.js
// ============================================================
import { Router } from 'express';

import {
  getProfile,
  updateProfile,
  getAllUsers,
  deleteUser,
} from '../controllers/user.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';

const router = Router();

// All user routes require authentication
router.use(protect);

// GET /api/users/profile    own profile
// PUT /api/users/profile    update own profile
router.route('/profile').get(getProfile).put(updateProfile);

// GET    /api/users         admin: list all users
// DELETE /api/users/:id    admin: delete user
router.get('/', adminOnly, getAllUsers);
router.delete('/:id', adminOnly, deleteUser);

export default router;
