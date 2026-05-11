import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validate } from '../middleware/validate.middleware.js';
import { authenticate } from '../middleware/auth.middleware.js';
import {
  register,
  login,
  logout,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  me,
} from '../controllers/auth.controller.js';
import {
  registerRules,
  loginRules,
  forgotPasswordRules,
  resetPasswordRules,
} from '../validators/auth.validators.js';

const router = Router();

router.post('/register', ...registerRules, validate, asyncHandler(register));
router.post('/login', ...loginRules, validate, asyncHandler(login));
router.post('/logout', asyncHandler(logout));
router.post('/refresh-token', asyncHandler(refreshAccessToken));
router.post(
  '/forgot-password',
  ...forgotPasswordRules,
  validate,
  asyncHandler(forgotPassword)
);
router.post(
  '/reset-password',
  ...resetPasswordRules,
  validate,
  asyncHandler(resetPassword)
);
router.get('/me', authenticate(true), asyncHandler(me));

export default router;
