import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  OnboardingDraft,
  OnboardingStep,
  OnboardingStatus,
  EMPTY_DRAFT,
} from '../../domain/entities';
import { ServiceLocator } from '../../core/ServiceLocator';
import { STORAGE_KEYS } from '../../core/constants';
import {
  validateProfileStep,
  validateDocumentStep,
  validateAddressStep,
  ValidationError,
} from '../utils/validation';

interface OnboardingState {
  draft: OnboardingDraft;
  currentStep: OnboardingStep;
  status: OnboardingStatus;
  error: string | null;
  validationErrors: ValidationError[];
  updateProfile: (profile: Partial<OnboardingDraft['profile']>) => void;
  updateDocument: (document: Partial<OnboardingDraft['document']>) => void;
  updateAddress: (address: Partial<OnboardingDraft['address']>) => void;
  updateConsents: (consents: Partial<OnboardingDraft['consents']>) => void;
  setStep: (step: OnboardingStep) => void;
  nextStep: () => void;
  prevStep: () => void;
  validateCurrentStep: () => boolean;
  submit: () => Promise<void>;
  reset: () => void;
  restore: () => Promise<void>;
}

const DRAFT_KEY = STORAGE_KEYS.ONBOARDING_DRAFT;
const STEP_KEY = STORAGE_KEYS.ONBOARDING_STEP;

function persistDraft(draft: OnboardingDraft, step: OnboardingStep) {
  AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(draft)).catch(() => { });
  AsyncStorage.setItem(STEP_KEY, String(step)).catch(() => { });
}

export const useOnboardingStore = create<OnboardingState>((set, get) => {
  const serviceLocator = ServiceLocator.getInstance();

  return {
    draft: { ...EMPTY_DRAFT },
    currentStep: 0,
    status: 'idle',
    error: null,
    validationErrors: [],

    updateProfile: (profile) => {
      const newDraft = {
        ...get().draft,
        profile: { ...get().draft.profile, ...profile },
      };
      set({ draft: newDraft });
      persistDraft(newDraft, get().currentStep);
      // Trigger validation for current step
      setTimeout(() => get().validateCurrentStep(), 0);
    },

    updateDocument: (document) => {
      const newDraft = {
        ...get().draft,
        document: { ...get().draft.document, ...document },
      };
      set({ draft: newDraft });
      persistDraft(newDraft, get().currentStep);
      // Trigger validation for current step
      setTimeout(() => get().validateCurrentStep(), 0);
    },

    updateAddress: (address) => {
      const newDraft = {
        ...get().draft,
        address: { ...get().draft.address, ...address },
      };
      set({ draft: newDraft });
      persistDraft(newDraft, get().currentStep);
      // Trigger validation for current step
      setTimeout(() => get().validateCurrentStep(), 0);
    },

    updateConsents: (consents) => {
      const newDraft = {
        ...get().draft,
        consents: { ...get().draft.consents, ...consents },
      };
      set({ draft: newDraft });
      persistDraft(newDraft, get().currentStep);
      // Trigger validation for current step
      setTimeout(() => get().validateCurrentStep(), 0);
    },

    setStep: (step) => {
      set({ currentStep: step });
      persistDraft(get().draft, step);
    },

    nextStep: () => {
      const isValid = get().validateCurrentStep();
      if (!isValid) {
        return;
      }
      const next = Math.min(get().currentStep + 1, 4) as OnboardingStep;
      set({ currentStep: next });
      persistDraft(get().draft, next);
    },

    prevStep: () => {
      const prev = Math.max(get().currentStep - 1, 0) as OnboardingStep;
      set({ currentStep: prev });
      persistDraft(get().draft, prev);
    },

    validateCurrentStep: () => {
      const { draft, currentStep } = get();
      let validationResult;

      switch (currentStep) {
        case 0: // Profile step
          validationResult = validateProfileStep(
            draft.profile.fullName,
            draft.profile.dateOfBirth,
            draft.profile.nationality
          );
          break;
        case 1: // Document step
          validationResult = validateDocumentStep(
            draft.document.type,
            draft.document.number
          );
          break;
        case 2: // Address step
          validationResult = validateAddressStep(
            draft.address.address,
            draft.address.city,
            draft.address.country
          );
          break;
        case 3: // Consents step - just verify terms accepted
          validationResult = {
            isValid: draft.consents.termsAccepted,
            errors: draft.consents.termsAccepted ? [] : [
              { field: 'termsAccepted', message: 'You must accept the terms and conditions' }
            ],
          };
          break;
        case 4: // Review step
          validationResult = { isValid: true, errors: [] };
          break;
        default:
          validationResult = { isValid: true, errors: [] };
      }

      set({ validationErrors: validationResult.errors });
      return validationResult.isValid;
    },

    submit: async () => {
      // Validate all steps before submitting
      const { draft } = get();

      const profileValidation = validateProfileStep(
        draft.profile.fullName,
        draft.profile.dateOfBirth,
        draft.profile.nationality
      );

      const documentValidation = validateDocumentStep(
        draft.document.type,
        draft.document.number
      );

      const addressValidation = validateAddressStep(
        draft.address.address,
        draft.address.city,
        draft.address.country
      );

      const allErrors = [
        ...profileValidation.errors,
        ...documentValidation.errors,
        ...addressValidation.errors,
      ];

      if (!draft.consents.termsAccepted) {
        allErrors.push({ field: 'termsAccepted', message: 'You must accept the terms and conditions' });
      }

      if (allErrors.length > 0) {
        set({
          status: 'error',
          error: 'Please fix the validation errors before submitting',
          validationErrors: allErrors,
        });
        throw new Error('Validation failed');
      }

      set({ status: 'submitting', error: null, validationErrors: [] });
      try {
        await serviceLocator.submitOnboardingUseCase(draft);
        set({ status: 'success' });
        AsyncStorage.removeItem(DRAFT_KEY).catch(() => { });
        AsyncStorage.removeItem(STEP_KEY).catch(() => { });
      } catch (err: any) {
        set({
          status: 'error',
          error: err.message || 'Submission failed',
        });
        throw err;
      }
    },

    reset: () => {
      set({
        draft: { ...EMPTY_DRAFT },
        currentStep: 0,
        status: 'idle',
        error: null,
      });
      AsyncStorage.removeItem(DRAFT_KEY).catch(() => { });
      AsyncStorage.removeItem(STEP_KEY).catch(() => { });
    },

    restore: async () => {
      try {
        const [draftStr, stepStr] = await Promise.all([
          AsyncStorage.getItem(DRAFT_KEY),
          AsyncStorage.getItem(STEP_KEY),
        ]);

        if (draftStr) {
          const draft = JSON.parse(draftStr) as OnboardingDraft;
          const step = stepStr ? (parseInt(stepStr, 10) as OnboardingStep) : 0;
          set({ draft, currentStep: step });
        }
      } catch {
        // Use defaults
      }
    },
  };
});
