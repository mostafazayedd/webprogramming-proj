import { Router } from 'express';
import { body } from 'express-validator';
import {
  createContactMessage,
  getAllContactMessages,
} from '../controllers/contact.controller.js';
import { protect, adminOnly } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';

const router = Router();

router.post(
  '/',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Please enter your name'),
    body('email').isEmail().withMessage('Enter a valid email address'),
    body('message')
      .trim()
      .isLength({ min: 10 })
      .withMessage('Message must be at least 10 characters'),
  ],
  validate,
  createContactMessage
);

router.get('/', protect, adminOnly, getAllContactMessages);

export default router;
