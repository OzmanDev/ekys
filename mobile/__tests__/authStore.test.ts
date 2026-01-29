// Mock the ServiceLocator BEFORE importing stores
const mockLoginUseCase = jest.fn();
const mockFetchUserUseCase = jest.fn();
const mockRestoreSessionUseCase = jest.fn();

jest.mock('../src/core/ServiceLocator', () => ({
  ServiceLocator: {
    getInstance: jest.fn(() => ({
      loginUseCase: mockLoginUseCase,
      fetchUserUseCase: mockFetchUserUseCase,
      restoreSessionUseCase: mockRestoreSessionUseCase,
      configureApi: jest.fn(),
    })),
  },
}));

import { useAuthStore } from '../src/presentation/stores';

describe('authStore', () => {
  beforeEach(() => {
    const { logout } = useAuthStore.getState();
    logout();
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should start in logged_out state with null values', () => {
      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_out');
      expect(state.tokens).toBeNull();
      expect(state.user).toBeNull();
      expect(state.error).toBeNull();
    });
  });

  describe('Login', () => {
    it('should successfully login with valid credentials', async () => {
      const mockTokens = {
        accessToken: 'test-access-token',
        refreshToken: 'test-refresh-token',
        expiresAt: new Date(Date.now() + 900000).toISOString(),
      };

      const mockUser = {
        id: 'USR-001',
        email: 'jane.doe@example.com',
        fullName: 'Jane Doe',
      };

      mockLoginUseCase.mockResolvedValue({ tokens: mockTokens, user: mockUser });

      await useAuthStore.getState().login('jane.doe@example.com', 'password123');

      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_in');
      expect(state.tokens).toEqual(mockTokens);
      expect(state.user).toEqual(mockUser);
      expect(state.error).toBeNull();
    });

    it('should set logging_in status during login', async () => {
      const mockTokens = {
        accessToken: 'token',
        refreshToken: 'refresh',
        expiresAt: new Date(Date.now() + 900000).toISOString(),
      };

      mockLoginUseCase.mockImplementation(() => {
        const state = useAuthStore.getState();
        expect(state.status).toBe('logging_in');
        return Promise.resolve({ tokens: mockTokens, user: null });
      });

      await useAuthStore.getState().login('test@test.com', 'password');
      expect(mockLoginUseCase).toHaveBeenCalled();
    });

    it('should handle login failure and preserve logged_out status', async () => {
      const error = new Error('Invalid credentials');
      mockLoginUseCase.mockRejectedValue(error);

      await expect(
        useAuthStore.getState().login('bad@example.com', 'wrong')
      ).rejects.toThrow('Invalid credentials');

      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_out');
      expect(state.error).toBe('Invalid credentials');
      expect(state.tokens).toBeNull();
      expect(state.user).toBeNull();
    });
  });

  describe('Logout', () => {
    it('should clear all auth state when logging out', async () => {
      const mockTokens = {
        accessToken: 'token',
        refreshToken: 'refresh',
        expiresAt: new Date(Date.now() + 900000).toISOString(),
      };

      mockLoginUseCase.mockResolvedValue({
        tokens: mockTokens,
        user: { id: 'USR-001', email: 'test@test.com', fullName: 'Test' },
      });

      await useAuthStore.getState().login('test@test.com', 'password');
      expect(useAuthStore.getState().status).toBe('logged_in');

      useAuthStore.getState().logout();

      const state = useAuthStore.getState();
      expect(state.status).toBe('logged_out');
      expect(state.tokens).toBeNull();
      expect(state.user).toBeNull();
      expect(state.error).toBeNull();
    });
  });

  describe('Session Expiry', () => {
    it('should handle session expiry and update state', () => {
      useAuthStore.getState().handleSessionExpired();

      const state = useAuthStore.getState();
      expect(state.status).toBe('expired');
      expect(state.tokens).toBeNull();
      expect(state.user).toBeNull();
      expect(state.error).toBe('Session expired. Please log in again.');
    });
  });

  describe('Fetch User', () => {
    it('should fetch user when authenticated', async () => {
      const mockUser = { id: 'USR-001', email: 'test@test.com', fullName: 'Test User' };
      mockFetchUserUseCase.mockResolvedValue(mockUser);

      await useAuthStore.getState().fetchUser();

      const state = useAuthStore.getState();
      expect(state.user).toEqual(mockUser);
    });

    it('should handle 401 errors by expiring session', async () => {
      const error = new Error('Unauthorized');
      (error as any).statusCode = 401;
      mockFetchUserUseCase.mockRejectedValue(error);

      await useAuthStore.getState().fetchUser();

      const state = useAuthStore.getState();
      expect(state.status).toBe('expired');
    });
  });
});
