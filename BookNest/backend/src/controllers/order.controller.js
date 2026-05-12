import Order from '../models/Order.model.js';
import Book  from '../models/Book.model.js';
import User from '../models/User.model.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const createOrder = asyncHandler(async (req, res) => {
  const { items, shippingAddress, shippingMethod, paymentMethod } = req.body;

  if (!items || items.length === 0) {
    throw new ApiError(400, 'No order items');
  }

  let totalPrice = 0;
  const resolvedItems = [];

  for (const item of items) {
    const book = await Book.findById(item.book);
    if (!book || !book.isActive) {
      throw new ApiError(404, `Book not found: ${item.book}`);
    }
    totalPrice += book.price * item.quantity;
    resolvedItems.push({
      book: book._id,
      title: book.title,
      price: book.price,
      quantity: item.quantity,
    });
  }

  const effectiveShippingAddress = {
    fullName: req.user.name,
    phone: shippingAddress?.phone || req.user.shippingAddress?.phone,
    city: shippingAddress?.city || req.user.shippingAddress?.city,
    address: shippingAddress?.address || req.user.shippingAddress?.address,
  };

  if (
    !effectiveShippingAddress.phone ||
    !effectiveShippingAddress.city ||
    !effectiveShippingAddress.address
  ) {
    throw new ApiError(400, 'Shipping details are required');
  }

  if (
    shippingAddress?.phone ||
    shippingAddress?.city ||
    shippingAddress?.address
  ) {
    await User.findByIdAndUpdate(req.user._id, {
      shippingAddress: {
        phone: effectiveShippingAddress.phone.trim(),
        city: effectiveShippingAddress.city.trim(),
        address: effectiveShippingAddress.address.trim(),
      },
    });
  }

  const shippingCost = shippingMethod === 'express' ? 10 : 5;
  totalPrice += shippingCost;

  const order = await Order.create({
    user: req.user._id,
    userName: req.user.name,
    items: resolvedItems,
    totalPrice,
    shippingAddress: effectiveShippingAddress,
    shippingMethod: shippingMethod || 'standard',
    paymentMethod: paymentMethod || 'card',
  });

  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email')
    .populate('items.book', 'title coverImage');

  if (req.app.get('io')) {
    req.app.get('io').emit('new-order', populatedOrder);
  }

  res.status(201).json(populatedOrder);
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .sort({ createdAt: -1 })
    .populate('items.book', 'title coverImage');
  res.json(orders);
});

export const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate(
    'items.book',
    'title coverImage'
  );

  if (!order) {
    throw new ApiError(404, 'Order not found');
  }

  if (
    order.user.toString() !== req.user._id.toString() &&
    req.user.role !== 'admin'
  ) {
    throw new ApiError(403, 'Not authorised to view this order');
  }

  res.json(order);
});

export const getAllOrders = asyncHandler(async (_req, res) => {
  const orders = await Order.find()
    .sort({ createdAt: -1 })
    .populate('user', 'name email')
    .populate('items.book', 'title');
  res.json(orders);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  );
  if (!order) {
    throw new ApiError(404, 'Order not found');
  }
  res.json(order);
});

export const getOrderStats = asyncHandler(async (_req, res) => {
  const stats = await Order.aggregate([
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalPrice' },
        totalOrders: { $sum: 1 },
      },
    },
  ]);

  const productStats = await Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.title',
        sales: { $sum: '$items.quantity' },
        revenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { sales: -1 } },
    { $limit: 10 },
  ]);

  res.json({
    totalRevenue: stats[0]?.totalRevenue || 0,
    totalOrders: stats[0]?.totalOrders || 0,
    topProducts: productStats,
  });
});
