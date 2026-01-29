import { VerificationStatus, SubmissionsResponse } from '../../../domain/entities';

export interface IVerificationRepository {
    getStatus(): Promise<VerificationStatus>;
    getSubmissions(): Promise<SubmissionsResponse>;
    updateStatus(status: string, reasons?: string[]): Promise<VerificationStatus>;
}
