import { VerificationStatus } from '../entities';
import { IVerificationRepository } from '../../data/repositories';

export function createFetchVerificationUseCase(verificationRepository: IVerificationRepository) {
  return async function fetchVerificationUseCase(): Promise<VerificationStatus> {
    return verificationRepository.getStatus();
  };
}
