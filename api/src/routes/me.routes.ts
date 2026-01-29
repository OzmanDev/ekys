import { Router } from 'express';
import { getMe } from '../controllers/me.controller';
import { authenticate } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.get('/', authenticate, asyncHandler(getMe as any));

export default router;
