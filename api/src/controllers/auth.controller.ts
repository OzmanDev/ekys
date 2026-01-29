import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { store } from '../store/memory-store';
import { AppError } from '../models/error';
import { JWT_SECRET, ACCESS_TOKEN_EXPIRY_SECONDS } from '../config';

function generateTokens(userId: string) {
  const accessToken = jwt.sign({ userId }, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY_SECONDS,
  });
  const refreshToken = uuidv4();
  const expiresAt = new Date(
    Date.now() + ACCESS_TOKEN_EXPIRY_SECONDS * 1000
  ).toISOString();

  return { accessToken, refreshToken, expiresAt };
}

export async function login(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body;

  const fieldErrors: Record<string, string> = {};
  if (!email) fieldErrors['email'] = 'Required';
  if (!password) fieldErrors['password'] = 'Required';

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('VALIDATION_ERROR', 'Invalid input', 400, { fieldErrors });
  }

  const user = store.findUserByEmail(email);
  if (!user || user.password !== password) {
    throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
  }

  const { accessToken, refreshToken, expiresAt } = generateTokens(user.id);

  store.saveSession({
    userId: user.id,
    accessToken,
    refreshToken,
    expiresAt,
  });

  res.json({
    accessToken,
    refreshToken,
    expiresAt,
  });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const { refreshToken } = req.body;

  if (!refreshToken) {
    throw new AppError('VALIDATION_ERROR', 'Refresh token is required', 400);
  }

  const session = store.findSessionByRefreshToken(refreshToken);
  if (!session) {
    throw new AppError('INVALID_TOKEN', 'Invalid refresh token', 401);
  }

  // Remove old session
  store.removeSession(session.accessToken);

  // Create new tokens
  const tokens = generateTokens(session.userId);

  store.saveSession({
    userId: session.userId,
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: tokens.expiresAt,
  });

  res.json({
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
    expiresAt: tokens.expiresAt,
  });
}
