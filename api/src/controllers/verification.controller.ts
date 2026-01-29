import { Response } from 'express';
import { store } from '../store/memory-store';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export async function getStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.userId!;
  const verification = store.getVerification(userId);

  if (!verification) {
    res.json({
      status: 'NOT_STARTED',
      updatedAt: null,
      details: { reasons: [] },
    });
    return;
  }

  res.json({
    status: verification.status,
    updatedAt: verification.updatedAt,
    details: verification.details,
  });
}
