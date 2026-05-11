import { User } from '../models/User.js';
import { sendSuccess, sendError } from '../utils/apiResponse.js';

/** Updates editable profile fields */
export async function updateProfile(req, res) {
  const { name, email } = req.body;

  const user = await User.findById(req.user.id);
  if (!user) {
    return sendError(res, 404, 'User not found.');
  }

  if (name !== undefined) user.name = String(name).trim();
  if (email !== undefined) {
    const nextEmail = String(email).toLowerCase().trim();
    const taken = await User.findOne({
      email: nextEmail,
      _id: { $ne: user._id },
    });
    if (taken) {
      return sendError(res, 409, 'Email is already in use.');
    }
    user.email = nextEmail;
  }

  await user.save();
  return sendSuccess(res, 200, 'Profile updated.', user.toSafeJSON());
}

/** Verifies old password before applying new bcrypt hash */
export async function changePassword(req, res) {
  const { currentPassword, newPassword, confirmNewPassword } = req.body;

  if (newPassword !== confirmNewPassword) {
    return sendError(res, 422, 'New passwords must match.');
  }

  const user = await User.findById(req.user.id).select(
    '+password +refreshSessions'
  );
  if (!user) {
    return sendError(res, 404, 'User not found.');
  }

  if (!(await user.comparePassword(currentPassword))) {
    return sendError(res, 403, 'Current password is incorrect.');
  }

  user.password = newPassword;
  user.refreshSessions = [];
  await user.save();

  return sendSuccess(
    res,
    200,
    'Password changed. Sessions cleared — please log in again.',
    null
  );
}
