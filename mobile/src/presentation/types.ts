// Re-export domain entities for convenience
export type {
  User,
  LoginCredentials as LoginRequest,
  AuthTokens,
  AuthStatus,
  OnboardingProfile,
  OnboardingDocument,
  OnboardingAddress,
  OnboardingConsents,
  OnboardingDraft,
  OnboardingStep,
  OnboardingStatus,
  VerificationStatusType,
  VerificationStatus,
} from '../domain/entities';

// Presentation-specific types
export type ThemeMode = 'light' | 'dark';

// Navigation types
export type RootStackParamList = {
  Login: undefined;
  Home: undefined;
  Onboarding: undefined;
  Settings: undefined;
};
