import { VerificationStatus } from '../../../domain/entities';

export interface IVerificationRepository {
    getStatus(): Promise<VerificationStatus>;
}
