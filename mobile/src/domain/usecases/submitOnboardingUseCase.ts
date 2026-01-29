import { v4 as uuidv4 } from 'uuid';
import { OnboardingDraft } from '../entities';
import { IOnboardingRepository } from '../../data/repositories';

export interface SubmitOnboardingResult {
  message: string;
  verification: {
    status: string;
    updatedAt: string;
  };
}

export function createSubmitOnboardingUseCase(onboardingRepository: IOnboardingRepository) {
  return async function submitOnboardingUseCase(
    draft: OnboardingDraft
  ): Promise<SubmitOnboardingResult> {
    const idempotencyKey = uuidv4();
    return onboardingRepository.submit(draft, idempotencyKey);
  };
}
