import Book from '../models/Book.model.js';
import { ApiError } from '../utils/apiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getBooks = asyncHandler(async (req, res) => {
  const { category, search, page = 1, limit = 10, adminView } = req.query;

  const filter = {};
  if (adminView !== 'true') {
    filter.isActive = true;
  }

  if (category && category !== 'all') {
    filter.category = category;
  }

  if (search) {
    filter.$text = { $search: search };
  }

  const parsedLimit = Math.min(Math.max(Number(limit), 1), 100);
  const skip = (Math.max(Number(page), 1) - 1) * parsedLimit;
  const total = await Book.countDocuments(filter);
  const books = await Book.find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(parsedLimit);

  res.json({
    books,
    page: Math.max(Number(page), 1),
    totalPages: Math.ceil(total / parsedLimit) || 1,
    total,
  });
});

export const getBookById = asyncHandler(async (req, res) => {
  const book = await Book.findById(req.params.id);
  if (!book || !book.isActive) {
    throw new ApiError(404, 'Book not found');
  }
  res.json(book);
});

export const createBook = asyncHandler(async (req, res) => {
  const book = await Book.create(req.body);
  res.status(201).json(book);
});

export const updateBook = asyncHandler(async (req, res) => {
  const book = await Book.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }
  res.json(book);
});

export const deleteBook = asyncHandler(async (req, res) => {
  const book = await Book.findByIdAndDelete(req.params.id);
  if (!book) {
    throw new ApiError(404, 'Book not found');
  }
  res.json({ message: 'Book permanently removed' });
});
