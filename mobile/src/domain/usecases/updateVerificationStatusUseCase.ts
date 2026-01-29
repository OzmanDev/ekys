import { VerificationStatus } from '../entities';
import { IVerificationRepository } from '../../data/repositories';

export function createUpdateVerificationStatusUseCase(verificationRepository: IVerificationRepository) {
    return async function updateVerificationStatusUseCase(status: string, reasons?: string[]): Promise<VerificationStatus> {
        return verificationRepository.updateStatus(status, reasons);
    };
}
