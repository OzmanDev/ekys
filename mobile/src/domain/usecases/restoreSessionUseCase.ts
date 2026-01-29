import * as SecureStore from 'expo-secure-store';
import { AuthTokens, User } from '../entities';
import { IAuthRepository } from '../../data/repositories';
import { STORAGE_KEYS } from '../../core/constants';

export interface RestoreSessionResult {
  tokens: AuthTokens;
  user: User | null;
}

export function createRestoreSessionUseCase(authRepository: IAuthRepository) {
  return async function restoreSessionUseCase(): Promise<RestoreSessionResult | null> {
    const stored = await SecureStore.getItemAsync(STORAGE_KEYS.AUTH_TOKENS);
    if (!stored) return null;

    const tokens: AuthTokens = JSON.parse(stored);
    if (new Date(tokens.expiresAt) <= new Date()) {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKENS);
      return null;
    }

    let user: User | null = null;
    try {
      user = await authRepository.getMe();
    } catch {
      // Session is valid but user fetch failed - return tokens anyway
    }

    return { tokens, user };
  };
}
