import { Response } from 'express';
import { store } from '../store/memory-store';
import { AppError } from '../models/error';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export async function getMe(req: AuthenticatedRequest, res: Response): Promise<void> {
  const user = store.findUserById(req.userId!);

  if (!user) {
    throw new AppError('USER_NOT_FOUND', 'User not found', 404);
  }

  res.json({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
  });
}
