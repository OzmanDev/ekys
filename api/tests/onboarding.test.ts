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

describe('POST /v1/onboarding/submit', () => {
  beforeEach(() => {
    store.reset();
  });

  it('should submit valid onboarding data', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send(validSubmission);

    expect(res.status).toBe(201);
    expect(res.body.message).toBe('Onboarding submitted successfully');
    expect(res.body.verification.status).toBe('IN_PROGRESS');
  });

  it('should return 400 for missing profile', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({ document: validSubmission.document, address: validSubmission.address, consents: validSubmission.consents });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.fieldErrors).toHaveProperty('profile');
  });

  it('should return 400 for missing profile fields', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({
        profile: { fullName: 'Jane' },
        document: validSubmission.document,
        address: validSubmission.address,
        consents: validSubmission.consents,
      });

    expect(res.status).toBe(400);
    expect(res.body.error.details.fieldErrors).toHaveProperty('profile.dateOfBirth');
    expect(res.body.error.details.fieldErrors).toHaveProperty('profile.nationality');
  });

  it('should return 400 when terms not accepted', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validSubmission,
        consents: { termsAccepted: false },
      });

    expect(res.status).toBe(400);
    expect(res.body.error.details.fieldErrors).toHaveProperty('consents.termsAccepted');
  });

  it('should return 401 without auth token', async () => {
    const res = await request(app)
      .post('/v1/onboarding/submit')
      .send(validSubmission);

    expect(res.status).toBe(401);
  });

  it('should handle idempotent submissions', async () => {
    const token = await getAccessToken();
    const idempotencyKey = 'test-key-123';

    const res1 = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .set('X-Idempotency-Key', idempotencyKey)
      .send(validSubmission);

    expect(res1.status).toBe(201);

    const res2 = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .set('X-Idempotency-Key', idempotencyKey)
      .send(validSubmission);

    expect(res2.status).toBe(200);
    expect(res2.body.message).toBe('Onboarding already submitted');
  });

  it('should return 400 when submitting duplicate document type', async () => {
    const token = await getAccessToken();

    const res1 = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send(validSubmission);

    expect(res1.status).toBe(201);

    const res2 = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send(validSubmission);

    expect(res2.status).toBe(400);
    expect(res2.body.error.code).toBe('VALIDATION_ERROR');
    expect(res2.body.error.details.fieldErrors['document.type']).toBe(
      'A document with this type has already been submitted'
    );
  });

  it('should allow submitting a different document type', async () => {
    const token = await getAccessToken();

    await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send(validSubmission);

    const res = await request(app)
      .post('/v1/onboarding/submit')
      .set('Authorization', `Bearer ${token}`)
      .send({
        ...validSubmission,
        document: { type: 'national_id', number: 'ID9876543' },
      });

    expect(res.status).toBe(201);
  });
});

describe('GET /v1/verification/status', () => {
  beforeEach(() => {
    store.reset();
  });

  it('should return NOT_STARTED for new user', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .get('/v1/verification/status')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('NOT_STARTED');
  });

  it('should return IN_PROGRESS after submission', async () => {
    const token = await getAccessToken();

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
});

describe('GET /v1/me', () => {
  beforeEach(() => {
    store.reset();
  });

  it('should return user info', async () => {
    const token = await getAccessToken();

    const res = await request(app)
      .get('/v1/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe('USR-001');
    expect(res.body.email).toBe('jane.doe@example.com');
    expect(res.body.fullName).toBe('Jane Doe');
    expect(res.body).not.toHaveProperty('password');
  });

  it('should return 401 without auth token', async () => {
    const res = await request(app).get('/v1/me');
    expect(res.status).toBe(401);
  });
});
