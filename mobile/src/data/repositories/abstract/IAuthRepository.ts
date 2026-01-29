import { User, AuthTokens } from '../../../domain/entities';

export interface IAuthRepository {
    login(email: string, password: string): Promise<{ tokens: AuthTokens; user: User | null }>;
    getMe(): Promise<User>;
}
