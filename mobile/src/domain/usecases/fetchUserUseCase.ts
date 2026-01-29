import { User } from '../entities';
import { IAuthRepository } from '../../data/repositories';

export function createFetchUserUseCase(authRepository: IAuthRepository) {
  return async function fetchUserUseCase(): Promise<User> {
    return authRepository.getMe();
  };
}
