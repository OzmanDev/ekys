import { VerificationStatus } from '../../domain/entities';
import { IVerificationRepository } from './abstract';
import { RemoteDataSource } from '../datasources/RemoteDataSource';

export class VerificationRepository implements IVerificationRepository {
    constructor(private remoteDataSource: RemoteDataSource) { }

    async getStatus(): Promise<VerificationStatus> {
        return this.remoteDataSource.getVerificationStatus();
    }
}
