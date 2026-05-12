import User          from '../models/User.model.js';
import { generateToken } from '../utils/generateToken.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, shippingAddress } = req.body;
  const normalizedEmail = email.toLowerCase().trim();

  const exists = await User.findOne({ email: normalizedEmail });
  if (exists) {
    throw new ApiError(400, 'An account with this email already exists');
  }
  const normalizedShippingAddress = {
    phone: shippingAddress.phone.trim(),
    city: shippingAddress.city.trim(),
    address: shippingAddress.address.trim(),
  };

  const user = await User.create({
    name,
    email: normalizedEmail,
    password,
    shippingAddress: normalizedShippingAddress,
  });

  res.status(201).json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    shippingAddress: user.shippingAddress,
    token: generateToken(user._id),
  });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    role: user.role,
    shippingAddress: user.shippingAddress,
    token: generateToken(user._id),
  });
});

export const getMe = asyncHandler(async (req, res) => {
  const { _id, name, email, role, shippingAddress, createdAt } = req.user;
  res.json({ _id, name, email, role, shippingAddress, createdAt });
});
