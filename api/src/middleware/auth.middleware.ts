import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { store } from '../store/memory-store';
import { AppError } from '../models/error';
import { JWT_SECRET } from '../config';

export interface AuthenticatedRequest extends Request {
  userId?: string;
}

export function authenticate(
  req: AuthenticatedRequest,
  _res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new AppError('UNAUTHORIZED', 'Missing or invalid authorization header', 401));
  }

  const token = authHeader.substring(7);

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    const session = store.findSessionByAccessToken(token);

    if (!session) {
      return next(new AppError('SESSION_EXPIRED', 'Session has expired', 401));
    }

    if (new Date(session.expiresAt) < new Date()) {
      store.removeSession(token);
      return next(new AppError('SESSION_EXPIRED', 'Session has expired', 401));
    }

    req.userId = decoded.userId;
    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      return next(new AppError('SESSION_EXPIRED', 'Session has expired', 401));
    }
    return next(new AppError('INVALID_TOKEN', 'Invalid token', 401));
  }
}
