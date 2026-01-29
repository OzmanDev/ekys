import { Response } from 'express';
import { store } from '../store/memory-store';
import { AuthenticatedRequest } from '../middleware/auth.middleware';
import { VerificationStatusType } from '../models/verification';
import { AppError } from '../models/error';

export async function getStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.userId!;
  const verification = store.getVerification(userId);

  if (!verification) {
    res.json({
      status: 'NOT_STARTED',
      updatedAt: null,
      details: { reasons: [] },
    });
    return;
  }

  res.json({
    status: verification.status,
    updatedAt: verification.updatedAt,
    details: verification.details,
  });
}

export async function getSubmissions(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.userId!;

  // Get all submissions for the user
  const submissions = store.getSubmissions(userId);
  const verification = store.getVerification(userId);

  // Calculate user status based on verification status
  let userStatus: VerificationStatusType = 'NOT_STARTED';

  if (verification) {
    userStatus = verification.status;
  }

  // If all submissions exist but no verification yet, default to IN_PROGRESS
  if (submissions.length > 0 && !verification) {
    userStatus = 'IN_PROGRESS';
  }

  // If we have multiple submissions, check if any are rejected
  if (submissions.length > 1) {
    // Simulated check - in a real system you'd have submission-level statuses
    // For now, we'll use the overall verification status
    if (userStatus === 'REJECTED') {
      userStatus = 'REJECTED';
    } else if (userStatus === 'APPROVED') {
      userStatus = 'APPROVED';
    } else {
      userStatus = 'IN_PROGRESS';
    }
  }

  res.json({
    userId,
    userStatus,
    submissions: submissions.map((submission) => ({
      id: submission.submittedAt, // Using submittedAt as submission ID
      profile: submission.profile,
      document: submission.document,
      address: submission.address,
      consents: submission.consents,
      submittedAt: submission.submittedAt,
      status: verification?.status || 'IN_PROGRESS',
    })),
    submissionCount: submissions.length,
  });
}

export async function updateStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.userId!;
  const { status, reasons } = req.body;

  // Validate status
  const validStatuses: VerificationStatusType[] = ['NOT_STARTED', 'IN_PROGRESS', 'APPROVED', 'REJECTED', 'MANUAL_REVIEW'];
  if (!status || !validStatuses.includes(status)) {
    throw new AppError(
      'INVALID_STATUS',
      `Status must be one of: ${validStatuses.join(', ')}`,
      400
    );
  }

  // Validate reasons if provided
  if (reasons !== undefined && !Array.isArray(reasons)) {
    throw new AppError('INVALID_REASONS', 'Reasons must be an array', 400);
  }

  // Update verification status
  store.setVerification({
    userId,
    status,
    updatedAt: new Date().toISOString(),
    details: {
      reasons: reasons || [],
    },
  });

  const verification = store.getVerification(userId);

  res.json({
    message: 'Verification status updated successfully',
    verification: {
      status: verification!.status,
      updatedAt: verification!.updatedAt,
      details: verification!.details,
    },
  });
}
