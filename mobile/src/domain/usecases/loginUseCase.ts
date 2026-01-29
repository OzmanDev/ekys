import { AuthTokens, User } from '../entities';
import { IAuthRepository } from '../../data/repositories';

export interface LoginResult {
  tokens: AuthTokens;
  user: User | null;
}

export function createLoginUseCase(authRepository: IAuthRepository) {
  return async function loginUseCase(email: string, password: string): Promise<LoginResult> {
    return authRepository.login(email, password);
  };
}
