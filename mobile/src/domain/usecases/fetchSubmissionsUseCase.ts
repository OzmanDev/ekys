import { SubmissionsResponse } from '../entities';
import { IVerificationRepository } from '../../data/repositories';

export function createFetchSubmissionsUseCase(verificationRepository: IVerificationRepository) {
    return async function fetchSubmissionsUseCase(): Promise<SubmissionsResponse> {
        return verificationRepository.getSubmissions();
    };
}
