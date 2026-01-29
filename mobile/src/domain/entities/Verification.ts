export type VerificationStatusType =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'APPROVED'
  | 'REJECTED'
  | 'MANUAL_REVIEW';

export interface VerificationStatus {
  status: VerificationStatusType;
  updatedAt: string | null;
  details: {
    reasons: string[];
  };
}
