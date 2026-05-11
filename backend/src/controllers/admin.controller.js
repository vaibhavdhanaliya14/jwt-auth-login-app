import { User } from '../models/User.js';
import { sendSuccess } from '../utils/apiResponse.js';

/** Example admin-only resource */
export async function listUsers(req, res) {
  const users = await User.find({}, 'name email role createdAt updatedAt').sort({
    createdAt: -1,
  });
  return sendSuccess(res, 200, 'Users (admin)', { users });
}
