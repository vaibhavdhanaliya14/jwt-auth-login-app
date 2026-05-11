import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';
import { hashToken, generateOpaqueToken } from '../utils/tokenCrypto.js';
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/jwt.utils.js';
import { sendPasswordResetEmail } from '../utils/email.utils.js';
import { env } from '../config/env.js';

/** Cookie name aligned with frontend expectations */
const REFRESH_COOKIE = 'refreshToken';

/** HTTP-only cookie options (see README: dev uses Vite proxy for same-origin) */
function refreshCookieOptions(maxAgeMs) {
  return {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: maxAgeMs,
  };
}

function buildTokens(userDoc) {
  const payload = {
    sub: userDoc._id.toString(),
    email: userDoc.email,
    role: userDoc.role,
  };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  const decoded = jwt.decode(refreshToken);
  const expiresAt = new Date((decoded.exp || 0) * 1000);
  const tokenHash = hashToken(refreshToken);
  return { accessToken, refreshToken, tokenHash, expiresAt };
}

/**
 * Registers a new account. Password is hashed in User model pre-save hook.
 */
export async function register(req, res) {
  const { name, email, password } = req.body;
  const exists = await User.findOne({ email: email?.toLowerCase?.() ?? email });
  if (exists) {
    return sendError(res, 409, 'An account with this email already exists.');
  }

  const user = await User.create({ name, email, password });

  const { accessToken, refreshToken, tokenHash, expiresAt } = buildTokens(user);
  const withSessions = await User.findById(user._id).select('+refreshSessions');
  await withSessions.addRefreshSession(tokenHash, expiresAt);

  res.cookie(
    REFRESH_COOKIE,
    refreshToken,
    refreshCookieOptions(expiresAt.getTime() - Date.now())
  );

  return sendSuccess(res, 201, 'Registered successfully.', {
    user: user.toSafeJSON(),
    accessToken,
    expiresIn: env.jwtAccessExpiresIn,
  });
}

/** Authenticates user; issues JWTs and stores refresh fingerprint */
export async function login(req, res) {
  const { email, password } = req.body;
  const user = await User.findOne({ email: email?.toLowerCase?.() ?? email })
    .select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return sendError(res, 401, 'Invalid email or password.');
  }

  const { accessToken, refreshToken, tokenHash, expiresAt } = buildTokens(user);
  const fresh = await User.findById(user._id).select('+refreshSessions');
  await fresh.addRefreshSession(tokenHash, expiresAt);

  res.cookie(
    REFRESH_COOKIE,
    refreshToken,
    refreshCookieOptions(expiresAt.getTime() - Date.now())
  );

  return sendSuccess(res, 200, 'Logged in.', {
    user: user.toSafeJSON(),
    accessToken,
    expiresIn: env.jwtAccessExpiresIn,
  });
}

/** Clears refresh cookie + removes hashed session from DB if present */
export async function logout(req, res) {
  const rt = req.cookies?.[REFRESH_COOKIE];

  try {
    if (rt) {
      const decoded = verifyRefreshToken(rt);
      const h = hashToken(rt);
      const user = await User.findById(decoded.sub).select('+refreshSessions');
      if (user) await user.removeRefreshSessionByHash(h);
    }
  } catch {
    /* stale cookie ok */
  }

  res.clearCookie(REFRESH_COOKIE, {
    httpOnly: true,
    secure: env.cookieSecure,
    sameSite: 'lax',
    path: '/',
  });

  return sendSuccess(res, 200, 'Logged out.');
}

/**
 * Rotates refresh token (replay detection via hash whitelist on user).
 */
export async function refreshAccessToken(req, res) {
  const rt = req.cookies?.[REFRESH_COOKIE];
  if (!rt) {
    return sendError(res, 401, 'Missing refresh token.');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(rt);
  } catch {
    res.clearCookie(REFRESH_COOKIE, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: 'lax',
      path: '/',
    });
    return sendError(res, 401, 'Invalid or expired refresh token.');
  }

  const incomingHash = hashToken(rt);
  const user = await User.findById(decoded.sub).select('+refreshSessions');

  if (!user) {
    return sendError(res, 401, 'User not found.');
  }

  const match = user.refreshSessions.some(
    (s) =>
      s.tokenHash === incomingHash && s.expiresAt && s.expiresAt > new Date()
  );

  if (!match) {
    res.clearCookie(REFRESH_COOKIE, {
      httpOnly: true,
      secure: env.cookieSecure,
      sameSite: 'lax',
      path: '/',
    });
    return sendError(res, 401, 'Refresh session revoked or expired.');
  }

  await user.removeRefreshSessionByHash(incomingHash);

  const { accessToken, refreshToken: newRt, tokenHash, expiresAt } =
    buildTokens(user);
  await user.addRefreshSession(tokenHash, expiresAt);

  res.cookie(
    REFRESH_COOKIE,
    newRt,
    refreshCookieOptions(expiresAt.getTime() - Date.now())
  );

  return sendSuccess(res, 200, 'Token refreshed.', {
    accessToken,
    user: user.toSafeJSON(),
    expiresIn: env.jwtAccessExpiresIn,
  });
}

/** Sends password reset link (opaque token hashed in DB) */
export async function forgotPassword(req, res) {
  const email = req.body.email?.toLowerCase?.() ?? '';
  const user = await User.findOne({ email }).select(
    '+passwordResetTokenHash +passwordResetExpires'
  );

  /** Always generic message to reduce email enumeration */
  const generic = sendSuccess(res, 200, 'If that email exists, you will receive a reset link.', null);

  if (!user) {
    return generic;
  }

  const plain = generateOpaqueToken(32);
  const tokenHash = hashToken(plain);
  user.passwordResetTokenHash = tokenHash;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000);
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl.replace(/\/$/, '')}/reset-password?token=${encodeURIComponent(
    plain
  )}&email=${encodeURIComponent(user.email)}`;

  await sendPasswordResetEmail(user.email, resetUrl, user.name);

  return generic;
}

/** Completes reset with plaintext token + new password */
export async function resetPassword(req, res) {
  const { token, password, confirmPassword } = req.body;

  if (password !== confirmPassword) {
    return sendError(res, 422, 'Passwords must match.');
  }

  const email = req.body.email?.toLowerCase?.() ?? '';

  const user = await User.findOne({
    email,
    passwordResetExpires: { $gt: new Date() },
  }).select('+passwordResetTokenHash +password +refreshSessions');

  if (!user || !user.passwordResetTokenHash) {
    return sendError(res, 400, 'Invalid or expired reset token.');
  }

  if (hashToken(token) !== user.passwordResetTokenHash) {
    return sendError(res, 400, 'Invalid or expired reset token.');
  }

  user.password = password;
  user.passwordResetTokenHash = undefined;
  user.passwordResetExpires = undefined;
  /** Clear all refresh sessions after password reset */
  user.refreshSessions = [];
  await user.save();

  return sendSuccess(res, 200, 'Password updated. Please log in again.', null);
}

/** Current identity from Access JWT — client can hydrate without DB read */
export async function me(req, res) {
  const user = await User.findById(req.user.id);
  if (!user) {
    return sendError(res, 404, 'User not found.');
  }
  return sendSuccess(res, 200, 'Profile', user.toSafeJSON());
}
