import { create } from 'zustand';
import { VerificationStatusType, Submission } from '../../domain/entities';
import { ServiceLocator } from '../../core/ServiceLocator';

interface VerificationState {
  status: VerificationStatusType;
  updatedAt: string | null;
  reasons: string[];
  submissions: Submission[];
  submissionCount: number;
  loading: boolean;
  fetch: () => Promise<void>;
  fetchSubmissions: () => Promise<void>;
  updateStatus: (status: VerificationStatusType, reasons?: string[]) => Promise<void>;
  reset: () => void;
}

export const useVerificationStore = create<VerificationState>((set) => {
  const serviceLocator = ServiceLocator.getInstance();

  return {
    status: 'NOT_STARTED',
    updatedAt: null,
    reasons: [],
    submissions: [],
    submissionCount: 0,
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

    fetchSubmissions: async () => {
      set({ loading: true });
      try {
        const data = await serviceLocator.fetchSubmissionsUseCase();
        set({
          status: data.userStatus,
          submissions: data.submissions,
          submissionCount: data.submissionCount,
          loading: false,
        });
      } catch {
        set({ loading: false });
      }
    },

    updateStatus: async (status, reasons) => {
      set({ loading: true });
      try {
        const data = await serviceLocator.updateVerificationStatusUseCase(status, reasons);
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
        submissions: [],
        submissionCount: 0,
        loading: false,
      });
    },
  };
});
