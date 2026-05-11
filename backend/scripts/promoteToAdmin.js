/**
 * CLI: Promote user to admin by email.
 *
 * Usage: node scripts/promoteToAdmin.js admin@example.com
 * Loads .env from backend root (run from backend folder).
 */
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { User } from '../src/models/User.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

dotenv.config({ path: path.join(__dirname, '..', '.env') });

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node scripts/promoteToAdmin.js <email>');
    process.exit(1);
  }
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/jwt-auth-app';
  await mongoose.connect(uri);

  const u = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role: 'admin' },
    { new: true }
  );

  if (!u) {
    console.error(`No user with email "${email}".`);
    process.exit(2);
  }
  console.log(`User ${u.email} is now admin.`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
