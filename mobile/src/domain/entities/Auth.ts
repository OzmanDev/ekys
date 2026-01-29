export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

export type AuthStatus = 'logged_out' | 'logging_in' | 'logged_in' | 'refreshing' | 'expired';
