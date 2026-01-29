import { Router } from 'express';
import { submit } from '../controllers/onboarding.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.post('/submit', authenticate, asyncHandler(submit as any));

export default router;
