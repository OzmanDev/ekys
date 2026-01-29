export interface OnboardingProfile {
  fullName: string;
  dateOfBirth: string;
  nationality: string;
}

export interface OnboardingDocument {
  type: string;
  number: string;
}

export interface OnboardingAddress {
  address: string;
  city: string;
  country: string;
}

export interface OnboardingConsents {
  termsAccepted: boolean;
}

export interface OnboardingDraft {
  profile: OnboardingProfile;
  document: OnboardingDocument;
  address: OnboardingAddress;
  consents: OnboardingConsents;
}

export type OnboardingStep = 0 | 1 | 2 | 3 | 4;
export type OnboardingStatus = 'idle' | 'submitting' | 'success' | 'error';

export const EMPTY_DRAFT: OnboardingDraft = {
  profile: { fullName: '', dateOfBirth: '', nationality: '' },
  document: { type: '', number: '' },
  address: { address: '', city: '', country: '' },
  consents: { termsAccepted: false },
};
