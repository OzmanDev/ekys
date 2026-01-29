import { create } from 'zustand';
import { VerificationStatusType } from '../../domain/entities';
import { ServiceLocator } from '../../core/ServiceLocator';

interface VerificationState {
  status: VerificationStatusType;
  updatedAt: string | null;
  reasons: string[];
  loading: boolean;
  fetch: () => Promise<void>;
  reset: () => void;
}

export const useVerificationStore = create<VerificationState>((set) => {
  const serviceLocator = ServiceLocator.getInstance();

  return {
    status: 'NOT_STARTED',
    updatedAt: null,
    reasons: [],
    loading: false,

    fetch: async () => {
      set({ loading: true });
      try {
        const data = await serviceLocator.fetchVerificationUseCase();
        set({
          status: data.status,
          updatedAt: data.updatedAt,
          reasons: data.details.reasons,
          loading: false,
        });
      } catch {
        set({ loading: false });
      }
    },

    reset: () => {
      set({
        status: 'NOT_STARTED',
        updatedAt: null,
        reasons: [],
        loading: false,
      });
    },
  };
});
