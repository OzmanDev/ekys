export type VerificationStatusType =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'APPROVED'
  | 'REJECTED'
  | 'MANUAL_REVIEW';

export interface VerificationStatus {
  userId: string;
  status: VerificationStatusType;
  updatedAt: string;
  details: {
    reasons: string[];
  };
}
