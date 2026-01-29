import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { AuthTokens, AuthStatus, User } from '../../domain/entities';
import { ServiceLocator } from '../../core/ServiceLocator';
import { STORAGE_KEYS } from '../../core/constants';

interface AuthState {
  status: AuthStatus;
  tokens: AuthTokens | null;
  user: User | null;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  restoreSession: () => Promise<void>;
  setTokens: (tokens: AuthTokens) => void;
  handleSessionExpired: () => void;
}

export const useAuthStore = create<AuthState>((set, get) => {
  const serviceLocator = ServiceLocator.getInstance();

  serviceLocator.configureApi({
    getTokens: () => get().tokens,
    onRefreshTokens: (tokens) => {
      set({ tokens, status: 'logged_in' });
      SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKENS, JSON.stringify(tokens)).catch(() => { });
    },
    onSessionExpired: () => {
      get().handleSessionExpired();
    },
  });

  return {
    status: 'logged_out',
    tokens: null,
    user: null,
    error: null,

    login: async (email, password) => {
      set({ status: 'logging_in', error: null });
      try {
        const { tokens, user } = await serviceLocator.loginUseCase(email, password);
        await SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKENS, JSON.stringify(tokens));
        set({ status: 'logged_in', tokens, user, error: null });
      } catch (err: any) {
        set({
          status: 'logged_out',
          error: err.message || 'Login failed',
        });
        throw err;
      }
    },

    logout: () => {
      SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKENS).catch(() => { });
      set({
        status: 'logged_out',
        tokens: null,
        user: null,
        error: null,
      });
    },

    fetchUser: async () => {
      try {
        const user = await serviceLocator.fetchUserUseCase();
        set({ user });
      } catch (err: any) {
        if (err.statusCode === 401) {
          get().handleSessionExpired();
        }
      }
    },

    restoreSession: async () => {
      try {
        const result = await serviceLocator.restoreSessionUseCase();
        if (result) {
          set({ tokens: result.tokens, status: 'logged_in', user: result.user });
        }
      } catch {
        // No stored session
      }
    },

    setTokens: (tokens) => {
      set({ tokens, status: 'logged_in' });
      SecureStore.setItemAsync(STORAGE_KEYS.AUTH_TOKENS, JSON.stringify(tokens)).catch(() => { });
    },

    handleSessionExpired: () => {
      SecureStore.deleteItemAsync(STORAGE_KEYS.AUTH_TOKENS).catch(() => { });
      set({
        status: 'expired',
        tokens: null,
        user: null,
        error: 'Session expired. Please log in again.',
      });
    },
  };
});
