// ============================================================
//  utils/seed.js  Seed the database with initial book data
//  Run: node src/utils/seed.js
// ============================================================
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import Book from '../models/Book.model.js';
import User from '../models/User.model.js';

const books = [
  { title: 'The Midnight Library',    author: 'Matt Haig',         price: 320, category: 'fiction',    tag: 'Bestseller', stock: 100 },
  { title: 'Atomic Habits',           author: 'James Clear',        price: 450, category: 'self-help',  tag: 'Popular',    stock: 50 },
  { title: 'Dune',                    author: 'Frank Herbert',      price: 280, category: 'fiction',    tag: 'Classic',    stock: 20 },
  { title: 'Clean Code',              author: 'Robert C. Martin',   price: 580, category: 'academic',   tag: 'Must Read',  stock: 15 },
  { title: 'The Alchemist',           author: 'Paulo Coelho',       price: 210, category: 'bestseller', tag: 'Bestseller', stock: 200 },
  { title: 'Sapiens',                 author: 'Yuval Noah Harari',  price: 490, category: 'bestseller', tag: 'Top Pick',   stock: 35 },
  { title: 'Introduction to AI',      author: 'Stuart Russell',     price: 600, category: 'academic',   tag: 'Academic',   stock: 10 },
  { title: 'Deep Work',               author: 'Cal Newport',        price: 340, category: 'self-help',  tag: 'Popular',    stock: 80 },
  { title: '1984',                    author: 'George Orwell',      price: 200, category: 'fiction',    tag: 'Classic',    stock: 120 },
  { title: 'The Psychology of Money', author: 'Morgan Housel',      price: 390, category: 'self-help',  tag: 'Bestseller', stock: 65 },
  { title: 'Data Structures',         author: 'Thomas Cormen',      price: 550, category: 'academic',   tag: 'Academic',   stock: 25 },
  { title: 'Rich Dad Poor Dad',       author: 'Robert Kiyosaki',    price: 310, category: 'bestseller', tag: 'Classic',    stock: 90 },
];

async function seed() {
  await connectDB();

  await Book.deleteMany({});
  await User.deleteMany({});
  console.log('🗑️  Cleared existing books and users');

  await User.create({
    name: 'BookNest Admin',
    email: 'admin@gmail.com',
    password: 'Admin@123456',
    role: 'admin',
    shippingAddress: {
      phone: '01000000000',
      city: 'Alexandria',
      address: 'BookNest HQ',
    },
  });
  console.log('Admin user created (admin@gmail.com / Admin@123456)');

  await Book.insertMany(books);
  console.log(`🌱 Seeded ${books.length} books with new prices`);

  await mongoose.disconnect();
  console.log('🔌 Disconnected from MongoDB');
  process.exit();
}

seed().catch(err => {
  console.error('❌ Seed failed:', err);
  process.exit();
});
