import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';

/**
 * Central error translator: hides stack in production, maps known libs to HTTP status.
 */
// eslint-disable-next-line no-unused-vars
export function errorMiddleware(err, req, res, next) {
  const isProd = process.env.NODE_ENV === 'production';

  if (err instanceof mongoose.Error.ValidationError) {
    const errors = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors,
    });
  }

  if (err.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'Duplicate field — already exists.',
    });
  }

  if (err instanceof jwt.JsonWebTokenError) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or malformed token.',
    });
  }

  if (err instanceof jwt.TokenExpiredError) {
    return res.status(401).json({
      success: false,
      message: 'Token expired.',
    });
  }

  const status = err.statusCode || err.status || 500;
  return res.status(status).json({
    success: false,
    message:
      status >= 500 && isProd ? 'Something went wrong.' : err.message || 'Error',
    ...(!isProd && err.stack ? { stack: err.stack.split('\n').slice(0, 12) } : {}),
  });
}
