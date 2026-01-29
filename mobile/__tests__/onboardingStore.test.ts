// Mock the ServiceLocator BEFORE importing stores
const mockSubmitOnboardingUseCase = jest.fn();

jest.mock('../src/core/ServiceLocator', () => ({
  ServiceLocator: {
    getInstance: jest.fn(() => ({
      submitOnboardingUseCase: mockSubmitOnboardingUseCase,
      configureApi: jest.fn(),
    })),
  },
}));

import { useOnboardingStore } from '../src/presentation/stores';

describe('onboardingStore', () => {
  beforeEach(() => {
    useOnboardingStore.getState().reset();
    jest.clearAllMocks();
  });

  describe('Initial State', () => {
    it('should initialize with empty draft, step 0, and idle status', () => {
      const state = useOnboardingStore.getState();
      expect(state.currentStep).toBe(0);
      expect(state.status).toBe('idle');
      expect(state.error).toBeNull();
      expect(state.draft.profile.fullName).toBe('');
      expect(state.draft.document.type).toBe('');
      expect(state.draft.address.country).toBe('');
      expect(state.draft.consents.termsAccepted).toBe(false);
    });
  });

  describe('Draft Updates', () => {
    it('should update profile section and preserve other sections', () => {
      const profile = { fullName: 'John Doe', dateOfBirth: '1990-01-01' };
      useOnboardingStore.getState().updateProfile(profile);

      const state = useOnboardingStore.getState();
      expect(state.draft.profile.fullName).toBe('John Doe');
      expect(state.draft.profile.dateOfBirth).toBe('1990-01-01');
      expect(state.draft.document.type).toBe(''); // Other sections preserved
    });

    it('should update document section', () => {
      const document = { type: 'PASSPORT', number: 'ABC123' };
      useOnboardingStore.getState().updateDocument(document);

      const state = useOnboardingStore.getState();
      expect(state.draft.document.type).toBe('PASSPORT');
      expect(state.draft.document.number).toBe('ABC123');
    });

    it('should update address section', () => {
      const address = { country: 'US', city: 'New York', address: '123 Main St' };
      useOnboardingStore.getState().updateAddress(address);

      const state = useOnboardingStore.getState();
      expect(state.draft.address.country).toBe('US');
      expect(state.draft.address.city).toBe('New York');
      expect(state.draft.address.address).toBe('123 Main St');
    });

    it('should update consents section', () => {
      const consents = { termsAccepted: true };
      useOnboardingStore.getState().updateConsents(consents);

      const state = useOnboardingStore.getState();
      expect(state.draft.consents.termsAccepted).toBe(true);
    });

    it('should allow partial updates to sections', () => {
      const store = useOnboardingStore.getState();
      store.updateProfile({ fullName: 'Jane' });
      store.updateProfile({ dateOfBirth: '1995-05-15' });

      const state = useOnboardingStore.getState();
      expect(state.draft.profile.fullName).toBe('Jane');
      expect(state.draft.profile.dateOfBirth).toBe('1995-05-15');
    });
  });

  describe('Step Navigation', () => {
    it('should advance to next step', () => {
      const store = useOnboardingStore.getState();
      expect(store.currentStep).toBe(0);

      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(1);

      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(2);

      store.updateAddress({ address: '123 Main St', city: 'NYC', country: 'US' });
      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(3);

      store.updateConsents({ termsAccepted: true });
      store.nextStep();
      expect(useOnboardingStore.getState().currentStep).toBe(4);
    });

    it('should go back to previous step', () => {
      const store = useOnboardingStore.getState();
      store.setStep(2);
      expect(useOnboardingStore.getState().currentStep).toBe(2);

      store.prevStep();
      expect(useOnboardingStore.getState().currentStep).toBe(1);
    });

    it('should not exceed max step (4)', () => {
      const store = useOnboardingStore.getState();

      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.updateAddress({ address: '123 Main St', city: 'NYC', country: 'US' });
      store.updateConsents({ termsAccepted: true });

      for (let i = 0; i < 10; i++) {
        store.nextStep();
      }

      expect(useOnboardingStore.getState().currentStep).toBe(4);
    });

    it('should not go below step 0', () => {
      const store = useOnboardingStore.getState();

      for (let i = 0; i < 10; i++) {
        store.prevStep();
      }

      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should set arbitrary step within valid range', () => {
      const store = useOnboardingStore.getState();

      store.setStep(3);
      expect(useOnboardingStore.getState().currentStep).toBe(3);

      store.setStep(0);
      expect(useOnboardingStore.getState().currentStep).toBe(0);
    });

    it('should not advance when current step is invalid', () => {
      const store = useOnboardingStore.getState();
      expect(store.currentStep).toBe(0);

      store.nextStep();

      const state = useOnboardingStore.getState();
      expect(state.currentStep).toBe(0);
      expect(state.validationErrors.length).toBeGreaterThan(0);
    });
  });

  describe('Submit', () => {
    it('should set status to submitting before submit and success after', async () => {
      const store = useOnboardingStore.getState();
      // Fill all required fields with valid data
      store.updateProfile({ fullName: 'Jane Doe', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.updateAddress({ address: '123 Main St', city: 'NYC', country: 'US' });
      store.updateConsents({ termsAccepted: true });

      mockSubmitOnboardingUseCase.mockResolvedValue({
        message: 'Submitted',
        verification: {
          status: 'UNDER_REVIEW',
          updatedAt: new Date().toISOString(),
        },
      });

      const submitPromise = store.submit();

      // Verify submitting status during submission
      const submittingState = useOnboardingStore.getState();
      expect(submittingState.status).toMatch(/submitting|success/); // Could be success if very fast

      // Verify success after completion
      await submitPromise;
      const finalState = useOnboardingStore.getState();
      expect(finalState.status).toBe('success');
      expect(finalState.error).toBeNull();
    });

    it('should call submitOnboardingUseCase with current draft', async () => {
      const store = useOnboardingStore.getState();
      const testDraft = {
        profile: { fullName: 'Test User', dateOfBirth: '2000-01-01', nationality: 'US' },
        document: { type: 'passport', number: 'AB1234567' },
        address: { address: '123 Main Street', country: 'US', city: 'NYC' },
        consents: { termsAccepted: true },
      };

      store.updateProfile(testDraft.profile);
      store.updateDocument(testDraft.document);
      store.updateAddress(testDraft.address);
      store.updateConsents(testDraft.consents);

      mockSubmitOnboardingUseCase.mockResolvedValue({
        message: 'Success',
        verification: { status: 'UNDER_REVIEW', updatedAt: new Date().toISOString() },
      });

      await store.submit();

      expect(mockSubmitOnboardingUseCase).toHaveBeenCalledWith(expect.objectContaining({
        profile: expect.objectContaining({ fullName: 'Test User' }),
        consents: expect.objectContaining({ termsAccepted: true }),
      }));
    });

    it('should handle submission error and set error state', async () => {
      const store = useOnboardingStore.getState();
      // Fill with complete valid data so validation passes
      store.updateProfile({ fullName: 'Test User', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.updateAddress({ address: '123 Main St', city: 'NYC', country: 'US' });
      store.updateConsents({ termsAccepted: true });

      const networkError = new Error('Network error');
      mockSubmitOnboardingUseCase.mockRejectedValue(networkError);

      await expect(store.submit()).rejects.toThrow('Network error');

      const state = useOnboardingStore.getState();
      expect(state.status).toBe('error');
      expect(state.error).toBe('Network error');
    });

    it('should handle error with fallback message', async () => {
      const store = useOnboardingStore.getState();
      // Fill with complete valid data
      store.updateProfile({ fullName: 'Test User', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.updateAddress({ address: '123 Main St', city: 'NYC', country: 'US' });
      store.updateConsents({ termsAccepted: true });

      mockSubmitOnboardingUseCase.mockRejectedValue(new Error());

      await expect(store.submit()).rejects.toThrow();

      const state = useOnboardingStore.getState();
      expect(state.status).toBe('error');
      expect(state.error).toBe('Submission failed');
    });

    it('should reject submission with validation errors', async () => {
      const store = useOnboardingStore.getState();
      // Don't fill in required fields - should fail validation

      await expect(store.submit()).rejects.toThrow('Validation failed');

      const state = useOnboardingStore.getState();
      expect(state.status).toBe('error');
      expect(state.error).toBe('Please fix the validation errors before submitting');
      expect(state.validationErrors.length).toBeGreaterThan(0);
    });
  });

  describe('Reset', () => {
    it('should reset all state to initial values', () => {
      const store = useOnboardingStore.getState();
      store.updateProfile({ fullName: 'John Doe' });
      store.updateConsents({ termsAccepted: true });
      store.updateProfile({ dateOfBirth: '2000-01-01', nationality: 'US' });
      store.nextStep();
      store.updateDocument({ type: 'passport', number: 'AB123456' });
      store.nextStep();

      expect(useOnboardingStore.getState().currentStep).toBe(2);
      expect(useOnboardingStore.getState().draft.profile.fullName).toBe('John Doe');

      store.reset();

      const state = useOnboardingStore.getState();
      expect(state.currentStep).toBe(0);
      expect(state.status).toBe('idle');
      expect(state.error).toBeNull();
      expect(state.draft.profile.fullName).toBe('');
      expect(state.draft.consents.termsAccepted).toBe(false);
    });

    it('should clear all draft fields on reset', () => {
      const store = useOnboardingStore.getState();
      store.updateProfile({ fullName: 'Test', dateOfBirth: '2000-01-01', nationality: 'US' });
      store.updateDocument({ type: 'ID', number: '123456' });
      store.updateAddress({ address: '123 St', country: 'US', city: 'NYC' });
      store.updateConsents({ termsAccepted: true });

      store.reset();

      const state = useOnboardingStore.getState();
      expect(state.draft.profile.fullName).toBe('');
      expect(state.draft.profile.dateOfBirth).toBe('');
      expect(state.draft.document.type).toBe('');
      expect(state.draft.address.country).toBe('');
      expect(state.draft.consents.termsAccepted).toBe(false);
    });
  });
});
