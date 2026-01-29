import { OnboardingDraft } from '../../domain/entities';
import { IOnboardingRepository } from './abstract';
import { RemoteDataSource } from '../datasources/RemoteDataSource';

export class OnboardingRepository implements IOnboardingRepository {
    constructor(private remoteDataSource: RemoteDataSource) { }

    async submit(draft: OnboardingDraft, idempotencyKey?: string): Promise<{
        message: string;
        verification: {
            status: string;
            updatedAt: string;
        };
    }> {
        return this.remoteDataSource.submitOnboarding(draft, idempotencyKey);
    }
}
