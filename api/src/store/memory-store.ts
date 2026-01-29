import { User } from '../models/user';
import { Session } from '../models/session';
import { VerificationStatus } from '../models/verification';
import { OnboardingSubmission } from '../models/onboarding';

class MemoryStore {
  private users: Map<string, User> = new Map();
  private sessions: Map<string, Session> = new Map();
  private refreshTokenIndex: Map<string, string> = new Map();
  private verifications: Map<string, VerificationStatus> = new Map();
  private submissions: Map<string, OnboardingSubmission[]> = new Map();
  private idempotencyIndex: Map<string, string> = new Map();

  constructor() {
    this.seed();
  }

  private seed(): void {
    const user: User = {
      id: 'USR-001',
      email: 'jane.doe@example.com',
      password: 'password123',
      fullName: 'Jane Doe',
    };
    this.users.set(user.id, user);

    const user2: User = {
      id: 'USR-002',
      email: 'john.smith@example.com',
      password: 'password123',
      fullName: 'John Smith',
    };
    this.users.set(user2.id, user2);
  }

  // Users
  findUserByEmail(email: string): User | undefined {
    for (const user of this.users.values()) {
      if (user.email === email) return user;
    }
    return undefined;
  }

  findUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  // Sessions
  saveSession(session: Session): void {
    this.sessions.set(session.accessToken, session);
    this.refreshTokenIndex.set(session.refreshToken, session.accessToken);
  }

  findSessionByAccessToken(accessToken: string): Session | undefined {
    return this.sessions.get(accessToken);
  }

  findSessionByRefreshToken(refreshToken: string): Session | undefined {
    const accessToken = this.refreshTokenIndex.get(refreshToken);
    if (!accessToken) return undefined;
    return this.sessions.get(accessToken);
  }

  removeSession(accessToken: string): void {
    const session = this.sessions.get(accessToken);
    if (session) {
      this.refreshTokenIndex.delete(session.refreshToken);
      this.sessions.delete(accessToken);
    }
  }

  // Verifications
  getVerification(userId: string): VerificationStatus | undefined {
    return this.verifications.get(userId);
  }

  setVerification(verification: VerificationStatus): void {
    this.verifications.set(verification.userId, verification);
  }

  // Submissions
  saveSubmission(submission: OnboardingSubmission): void {
    const existing = this.submissions.get(submission.userId) || [];
    existing.push(submission);
    this.submissions.set(submission.userId, existing);
    if (submission.idempotencyKey) {
      this.idempotencyIndex.set(
        `${submission.userId}:${submission.idempotencyKey}`,
        submission.userId
      );
    }
  }

  findSubmissionByIdempotencyKey(
    userId: string,
    idempotencyKey: string
  ): OnboardingSubmission | undefined {
    const key = `${userId}:${idempotencyKey}`;
    const id = this.idempotencyIndex.get(key);
    if (!id) return undefined;
    const submissions = this.submissions.get(id);
    return submissions?.find((s) => s.idempotencyKey === idempotencyKey);
  }

  hasSubmissionWithDocumentType(userId: string, documentType: string): boolean {
    const submissions = this.submissions.get(userId);
    if (!submissions) return false;
    return submissions.some((s) => s.document.type === documentType);
  }

  getSubmissions(userId: string): OnboardingSubmission[] {
    return this.submissions.get(userId) || [];
  }

  // Reset (for testing)
  reset(): void {
    this.users.clear();
    this.sessions.clear();
    this.refreshTokenIndex.clear();
    this.verifications.clear();
    this.submissions.clear();
    this.idempotencyIndex.clear();
    this.seed();
  }
}

export const store = new MemoryStore();
