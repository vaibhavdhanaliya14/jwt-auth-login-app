import { verifyAccessToken } from '../utils/jwt.utils.js';

/**
 * Verifies Bearer access JWT and attaches `req.user` for downstream handlers.
 */
export function authenticate(required = true) {
  return (req, res, next) => {
    const header = req.headers.authorization || '';
    const [, token] = header.split(' ');

    if (!token || header.split(' ')[0] !== 'Bearer') {
      if (!required) {
        req.user = undefined;
        return next();
      }
      return res.status(401).json({
        success: false,
        message: 'Authorization required (Bearer token).',
      });
    }

    try {
      const decoded = verifyAccessToken(token);
      req.user = {
        id: decoded.sub,
        email: decoded.email,
        role: decoded.role || 'user',
      };
      return next();
    } catch {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired access token.',
      });
    }
  };
}
