import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

/**
 * Access tokens: short-lived, sent to client in JSON (memory/localStorage typical).
 * Refresh tokens: longer-lived JWT string stored mainly in HTTP-only cookie; server keeps hash.
 */
export function signAccessToken(payload) {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn,
    issuer: 'jwt-auth-api',
    audience: 'jwt-auth-client',
  });
}

export function signRefreshToken(payload) {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn,
    issuer: 'jwt-auth-api',
    audience: 'jwt-auth-refresh',
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.jwtAccessSecret, {
    issuer: 'jwt-auth-api',
    audience: 'jwt-auth-client',
  });
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, env.jwtRefreshSecret, {
    issuer: 'jwt-auth-api',
    audience: 'jwt-auth-refresh',
  });
}
