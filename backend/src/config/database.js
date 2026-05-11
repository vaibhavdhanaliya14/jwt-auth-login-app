import mongoose from 'mongoose';
import { env } from './env.js';

/**
 * MongoDB connection using Mongoose.
 * Connection is reused across requests (single pool).
 */
export async function connectDatabase() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongodbUri);
  console.log('[db] Connected to MongoDB');
}
