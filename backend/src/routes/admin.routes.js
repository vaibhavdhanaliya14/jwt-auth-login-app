import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/admin.middleware.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { listUsers } from '../controllers/admin.controller.js';

const router = Router();

router.use(authenticate(), requireAdmin);

router.get('/users', asyncHandler(listUsers));

export default router;
