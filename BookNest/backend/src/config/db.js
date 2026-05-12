import mongoose from 'mongoose';
import { ApiError } from '../utils/apiError.js';

export async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new ApiError(500, 'MONGO_URI is required in environment variables');
  }

  const conn = await mongoose.connect(process.env.MONGO_URI);
  console.log(`MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
}
