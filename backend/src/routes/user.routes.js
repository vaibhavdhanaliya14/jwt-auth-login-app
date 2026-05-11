import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { updateProfile, changePassword } from '../controllers/user.controller.js';
import {
  updateProfileRules,
  updateProfileEitherRule,
  changePasswordRules,
} from '../validators/user.validators.js';

const router = Router();

router.use(authenticate());

router.patch(
  '/profile',
  ...updateProfileEitherRule,
  ...updateProfileRules,
  validate,
  asyncHandler(updateProfile)
);

router.patch(
  '/password',
  ...changePasswordRules,
  validate,
  asyncHandler(changePassword)
);

export default router;
