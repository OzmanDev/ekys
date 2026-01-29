import { VerificationStatusType } from './Verification';

export interface SubmissionProfile {
    fullName: string;
    dateOfBirth: string;
    nationality: string;
}

export interface SubmissionDocument {
    type: string;
    number: string;
}

export interface SubmissionAddress {
    address: string;
    city: string;
    country: string;
}

export interface SubmissionConsents {
    termsAccepted: boolean;
}

export interface Submission {
    id: string;
    profile: SubmissionProfile;
    document: SubmissionDocument;
    address: SubmissionAddress;
    consents: SubmissionConsents;
    submittedAt: string;
    status: VerificationStatusType;
}

export interface SubmissionsResponse {
    userId: string;
    userStatus: VerificationStatusType;
    submissions: Submission[];
    submissionCount: number;
}
