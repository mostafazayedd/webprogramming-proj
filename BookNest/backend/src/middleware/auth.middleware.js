import jwt  from 'jsonwebtoken';
import User from '../models/User.model.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Not authorized, token missing');
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  req.user = await User.findById(decoded.id);

  if (!req.user) {
    throw new ApiError(401, 'Not authorized, user no longer exists');
  }

  next();
});

export function adminOnly(req, res, next) {
  if (req.user?.role !== 'admin') {
    throw new ApiError(403, 'Admin access required');
  }
  return next();
}
