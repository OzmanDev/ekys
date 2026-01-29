import { User, AuthTokens } from '../../domain/entities';
import { IAuthRepository } from './abstract';
import { RemoteDataSource } from '../datasources/RemoteDataSource';

export class AuthRepository implements IAuthRepository {
    constructor(private remoteDataSource: RemoteDataSource) { }

    async login(email: string, password: string): Promise<{ tokens: AuthTokens; user: User | null }> {
        const tokens = await this.remoteDataSource.login({ email, password });

        let user: User | null = null;
        try {
            user = await this.remoteDataSource.getMe();
        } catch {
            // Non-critical: user info can be fetched later
        }

        return { tokens, user };
    }

    async getMe(): Promise<User> {
        return this.remoteDataSource.getMe();
    }
}
