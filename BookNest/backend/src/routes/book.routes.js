// ============================================================
//  routes/book.routes.js
// ============================================================
import { Router } from 'express';
import { body }   from 'express-validator';

import {
  getBooks,
  getBookById,
  createBook,
  updateBook,
  deleteBook,
} from '../controllers/book.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import { validate }           from '../middleware/validate.middleware.js';

const router = Router();

const bookValidation = [
  body('title').optional().trim().notEmpty().withMessage('Title is required'),
  body('author').optional().trim().notEmpty().withMessage('Author is required'),
  body('price').optional().isFloat({ min: 0 }).withMessage('Price must be a positive number'),
  body('category')
    .optional()
    .isIn(['fiction', 'academic', 'bestseller', 'self-help'])
    .withMessage('Invalid category'),
  body('stock').optional().isInt({ min: 0 }).withMessage('Stock must be a positive integer'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

// GET  /api/books           public
// POST /api/books           admin only
router
  .route('/')
  .get(getBooks)
  .post(protect, adminOnly, bookValidation, validate, createBook);

// GET    /api/books/:id     public
// PUT    /api/books/:id     admin only
// DELETE /api/books/:id     admin only
router
  .route('/:id')
  .get(getBookById)
  .put(protect, adminOnly, bookValidation, validate, updateBook)
  .delete(protect, adminOnly, deleteBook);

export default router;
