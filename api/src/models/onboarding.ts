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

export interface OnboardingSubmission {
  userId: string;
  profile: OnboardingProfile;
  document: OnboardingDocument;
  address: OnboardingAddress;
  consents: OnboardingConsents;
  submittedAt: string;
  idempotencyKey?: string;
}
