import crypto from 'crypto';

/** Fast one-way fingerprint for JWT strings stored server-side */
export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(rawToken).digest('hex');
}

/** Opaque hex token for password reset (high entropy, no JWT needed) */
export function generateOpaqueToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}
