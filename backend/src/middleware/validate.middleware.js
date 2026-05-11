import { validationResult } from 'express-validator';

/**
 * After express-validator chains, reject with consolidated field messages.
 */
export function validate(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();
  const errors = result.array().map((e) => ({
    path: e.path,
    msg: e.msg,
  }));
  const messages = errors.map((e) => e.msg || e.path);
  return res.status(422).json({
    success: false,
    message: 'Validation failed',
    errors: messages,
  });
}
