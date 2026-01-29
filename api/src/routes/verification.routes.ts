import { Router } from 'express';
import { getStatus, getSubmissions, updateStatus } from '../controllers/verification.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/status', authenticate, asyncHandler(getStatus as any));
router.get('/submissions', authenticate, asyncHandler(getSubmissions as any));
router.put('/status', authenticate, asyncHandler(updateStatus as any));

export default router;
