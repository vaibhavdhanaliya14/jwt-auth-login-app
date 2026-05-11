import { body } from 'express-validator';

export const updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Invalid name'),
  body('email')
    .optional()
    .trim()
    .isEmail()
    .withMessage('Enter a valid email'),
];

/** At least one profile field optional per request */
export const updateProfileEitherRule = [
  body().custom((_v, { req }) => {
    const { name, email } = req.body || {};
    if (name === undefined && email === undefined) {
      throw new Error('Provide name and/or email to update');
    }
    return true;
  }),
];

export const changePasswordRules = [
  body('currentPassword').notEmpty(),
  body('newPassword')
    .notEmpty()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('confirmNewPassword')
    .notEmpty()
    .custom((value, { req }) => {
      if (value !== req.body.newPassword)
        throw new Error('Confirmation must match');
      return true;
    }),
];
