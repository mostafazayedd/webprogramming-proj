import User from '../models/User.model.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getProfile = asyncHandler(async (req, res) => {
  const { _id, name, email, role, shippingAddress, createdAt } = req.user;
  res.json({ _id, name, email, role, shippingAddress, createdAt });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  if (req.body.name) user.name = req.body.name;
  if (req.body.email) user.email = req.body.email.toLowerCase().trim();
  if (req.body.password) user.password = req.body.password;
  if (req.body.shippingAddress) {
    user.shippingAddress = {
      phone: req.body.shippingAddress.phone?.trim() || user.shippingAddress?.phone,
      city: req.body.shippingAddress.city?.trim() || user.shippingAddress?.city,
      address: req.body.shippingAddress.address?.trim() || user.shippingAddress?.address,
    };
  }

  const updated = await user.save();

  res.json({
    _id: updated._id,
    name: updated.name,
    email: updated.email,
    role: updated.role,
    shippingAddress: updated.shippingAddress,
  });
});

export const getAllUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  res.json(users);
});

export const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    throw new ApiError(404, 'User not found');
  }
  res.json({ message: 'User deleted' });
});
