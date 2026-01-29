import { VerificationStatus, SubmissionsResponse } from '../../domain/entities';
import { IVerificationRepository } from './abstract';
import { RemoteDataSource } from '../datasources/RemoteDataSource';

export class VerificationRepository implements IVerificationRepository {
    constructor(private remoteDataSource: RemoteDataSource) { }

    async getStatus(): Promise<VerificationStatus> {
        return this.remoteDataSource.getVerificationStatus();
    }

    async getSubmissions(): Promise<SubmissionsResponse> {
        return this.remoteDataSource.getSubmissions();
    }

    async updateStatus(status: string, reasons?: string[]): Promise<VerificationStatus> {
        return this.remoteDataSource.updateVerificationStatus(status, reasons);
    }
}
