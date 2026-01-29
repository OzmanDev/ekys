import { Router } from 'express';
import { getStatus } from '../controllers/verification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/status', authenticate, asyncHandler(getStatus as any));

export default router;
