import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { store } from '../src/store/memory-store';

async function getAccessToken(): Promise<string> {
    const res = await request(app)
        .post('/v1/auth/login')
        .send({ email: 'jane.doe@example.com', password: 'password123' });
    return res.body.accessToken;
}

const validSubmission = {
    profile: {
        fullName: 'Jane Doe',
        dateOfBirth: '1990-01-15',
        nationality: 'US',
    },
    document: {
        type: 'passport',
        number: 'AB1234567',
    },
    address: {
        address: '123 Main St',
        city: 'New York',
        country: 'US',
    },
    consents: {
        termsAccepted: true,
    },
};

describe('GET /v1/verification/status', () => {
    beforeEach(() => {
        store.reset();
    });

    it('should return NOT_STARTED status when no verification exists', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .get('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('NOT_STARTED');
        expect(res.body.updatedAt).toBeNull();
        expect(res.body.details.reasons).toEqual([]);
    });

    it('should return IN_PROGRESS status after submission', async () => {
        const token = await getAccessToken();

        // Submit onboarding data first
        await request(app)
            .post('/v1/onboarding/submit')
            .set('Authorization', `Bearer ${token}`)
            .send(validSubmission);

        const res = await request(app)
            .get('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.status).toBe('IN_PROGRESS');
    });

    it('should return 401 without auth token', async () => {
        const res = await request(app).get('/v1/verification/status');
        expect(res.status).toBe(401);
    });
});

describe('GET /v1/verification/submissions', () => {
    beforeEach(() => {
        store.reset();
    });

    it('should return empty submissions list when no submissions exist', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .get('/v1/verification/submissions')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.submissions).toEqual([]);
        expect(res.body.submissionCount).toBe(0);
        expect(res.body.userStatus).toBe('NOT_STARTED');
    });

    it('should return submitted data with IN_PROGRESS status', async () => {
        const token = await getAccessToken();

        // Submit onboarding data
        await request(app)
            .post('/v1/onboarding/submit')
            .set('Authorization', `Bearer ${token}`)
            .send(validSubmission);

        const res = await request(app)
            .get('/v1/verification/submissions')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.submissionCount).toBe(1);
        expect(res.body.userStatus).toBe('IN_PROGRESS');
        expect(res.body.submissions).toHaveLength(1);

        const submission = res.body.submissions[0];
        expect(submission.profile.fullName).toBe('Jane Doe');
        expect(submission.document.type).toBe('passport');
        expect(submission.address.city).toBe('New York');
        expect(submission.consents.termsAccepted).toBe(true);
        expect(submission.status).toBe('IN_PROGRESS');
    });

    it('should return multiple submissions if submitted multiple times', async () => {
        const token = await getAccessToken();

        // Submit onboarding data with passport
        await request(app)
            .post('/v1/onboarding/submit')
            .set('Authorization', `Bearer ${token}`)
            .send(validSubmission);

        // Submit onboarding data with different document type (driver's license)
        await request(app)
            .post('/v1/onboarding/submit')
            .set('Authorization', `Bearer ${token}`)
            .send({
                ...validSubmission,
                document: { type: 'driver_license', number: 'DL123456' },
            });

        const res = await request(app)
            .get('/v1/verification/submissions')
            .set('Authorization', `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body.submissionCount).toBe(2);
        expect(res.body.submissions).toHaveLength(2);
    });

    it('should return 401 without auth token', async () => {
        const res = await request(app).get('/v1/verification/submissions');
        expect(res.status).toBe(401);
    });
});
describe('PUT /v1/verification/status', () => {
    beforeEach(() => {
        store.reset();
    });

    it('should update verification status to APPROVED', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .put('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'APPROVED',
                reasons: [],
            });

        expect(res.status).toBe(200);
        expect(res.body.message).toBe('Verification status updated successfully');
        expect(res.body.verification.status).toBe('APPROVED');
        expect(res.body.verification.updatedAt).toBeDefined();
    });

    it('should update verification status to REJECTED with reasons', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .put('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'REJECTED',
                reasons: ['Document not clear', 'Missing signature'],
            });

        expect(res.status).toBe(200);
        expect(res.body.verification.status).toBe('REJECTED');
        expect(res.body.verification.details.reasons).toEqual(['Document not clear', 'Missing signature']);
    });

    it('should update verification status to MANUAL_REVIEW', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .put('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'MANUAL_REVIEW',
                reasons: ['Additional verification needed'],
            });

        expect(res.status).toBe(200);
        expect(res.body.verification.status).toBe('MANUAL_REVIEW');
    });

    it('should reject invalid status', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .put('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'INVALID_STATUS',
            });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('INVALID_STATUS');
    });

    it('should reject non-array reasons', async () => {
        const token = await getAccessToken();

        const res = await request(app)
            .put('/v1/verification/status')
            .set('Authorization', `Bearer ${token}`)
            .send({
                status: 'REJECTED',
                reasons: 'not an array',
            });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('INVALID_REASONS');
    });

    it('should return 401 without auth token', async () => {
        const res = await request(app)
            .put('/v1/verification/status')
            .send({
                status: 'APPROVED',
            });

        expect(res.status).toBe(401);
    });
});