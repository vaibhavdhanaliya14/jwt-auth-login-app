import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

/** Max simultaneous refresh-token sessions per user for multi-device login */
const MAX_REFRESH_SESSIONS = 5;

const refreshSessionSchema = new mongoose.Schema(
  {
    tokenHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name is too long'],
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please use a valid email'],
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [8, 'Password must be at least 8 characters'],
      select: false,
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    /** Hashed opaque refresh-token sessions (JWT id is validated then hash matched here) */
    refreshSessions: {
      type: [refreshSessionSchema],
      default: [],
      select: false,
    },
    /** bcrypt hash of reset token (opaque), not JWT */
    passwordResetTokenHash: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.methods.comparePassword = async function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

/** Store a new hashed refresh session; prune oldest if over limit */
userSchema.methods.addRefreshSession = async function addRefreshSession(
  tokenHash,
  expiresAt
) {
  this.refreshSessions.push({ tokenHash, expiresAt });
  while (this.refreshSessions.length > MAX_REFRESH_SESSIONS) {
    this.refreshSessions.shift();
  }
  await this.save({ validateModifiedOnly: true });
};

userSchema.methods.removeRefreshSessionByHash = async function removeByHash(
  tokenHash
) {
  this.refreshSessions = this.refreshSessions.filter(
    (s) => s.tokenHash !== tokenHash
  );
  await this.save({ validateModifiedOnly: true });
};

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    createdAt: this.createdAt,
    updatedAt: this.updatedAt,
  };
};

export const User = mongoose.model('User', userSchema);
