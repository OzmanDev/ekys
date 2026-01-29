import { Response } from 'express';
import { store } from '../store/memory-store';
import { AppError } from '../models/error';
import { AuthenticatedRequest } from '../middleware/auth.middleware';

export async function submit(req: AuthenticatedRequest, res: Response): Promise<void> {
  const userId = req.userId!;
  const { profile, document, address, consents } = req.body;
  const idempotencyKey = req.headers['x-idempotency-key'] as string | undefined;

  // Idempotency check
  if (idempotencyKey) {
    const existing = store.findSubmissionByIdempotencyKey(userId, idempotencyKey);
    if (existing) {
      const verification = store.getVerification(userId);
      res.json({
        message: 'Onboarding already submitted',
        verification: verification
          ? { status: verification.status, updatedAt: verification.updatedAt }
          : undefined,
      });
      return;
    }
  }

  // Validate
  const fieldErrors: Record<string, string> = {};

  if (!profile) {
    fieldErrors['profile'] = 'Required';
  } else {
    if (!profile.fullName) fieldErrors['profile.fullName'] = 'Required';
    if (!profile.dateOfBirth) fieldErrors['profile.dateOfBirth'] = 'Required';
    if (!profile.nationality) fieldErrors['profile.nationality'] = 'Required';
  }

  if (!document) {
    fieldErrors['document'] = 'Required';
  } else {
    if (!document.type) fieldErrors['document.type'] = 'Required';
    if (!document.number) fieldErrors['document.number'] = 'Required';
  }

  if (!address) {
    fieldErrors['address'] = 'Required';
  } else {
    if (!address.address) fieldErrors['address.address'] = 'Required';
    if (!address.city) fieldErrors['address.city'] = 'Required';
    if (!address.country) fieldErrors['address.country'] = 'Required';
  }

  if (!consents) {
    fieldErrors['consents'] = 'Required';
  } else {
    if (!consents.termsAccepted) fieldErrors['consents.termsAccepted'] = 'Must accept terms';
  }

  if (Object.keys(fieldErrors).length > 0) {
    throw new AppError('VALIDATION_ERROR', 'Invalid input', 400, { fieldErrors });
  }

  if (store.hasSubmissionWithDocumentType(userId, document.type)) {
    throw new AppError('VALIDATION_ERROR', 'Invalid input', 400, {
      fieldErrors: { 'document.type': 'A document with this type has already been submitted' },
    });
  }

  store.saveSubmission({
    userId,
    profile,
    document,
    address,
    consents,
    submittedAt: new Date().toISOString(),
    idempotencyKey,
  });

  store.setVerification({
    userId,
    status: 'IN_PROGRESS',
    updatedAt: new Date().toISOString(),
    details: { reasons: [] },
  });

  res.status(201).json({
    message: 'Onboarding submitted successfully',
    verification: {
      status: 'IN_PROGRESS',
      updatedAt: new Date().toISOString(),
    },
  });
}
