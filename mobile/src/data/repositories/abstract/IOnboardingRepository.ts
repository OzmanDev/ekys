import { OnboardingDraft } from '../../../domain/entities';

export interface IOnboardingRepository {
    submit(draft: OnboardingDraft, idempotencyKey?: string): Promise<{
        message: string;
        verification: {
            status: string;
            updatedAt: string;
        };
    }>;
}
