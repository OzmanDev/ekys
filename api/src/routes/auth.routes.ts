import { Router } from 'express';
import { login, refresh } from '../controllers/auth.controller';
import { asyncHandler } from '../middleware/async-handler';

const router = Router();

router.post('/login', asyncHandler(login));
router.post('/refresh', asyncHandler(refresh));

export default router;
