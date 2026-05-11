import { Router } from 'express';
import authRoutes from './auth.routes.js';
import userRoutes from './user.routes.js';
import adminRoutes from './admin.routes.js';

/**
 * Aggregates REST route modules under `/api`.
 */
const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/admin', adminRoutes);

router.get('/health', (_req, res) =>
  res.json({ success: true, message: 'OK', uptime: process.uptime() })
);

export default router;
