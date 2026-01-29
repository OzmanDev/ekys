import { describe, it, expect, beforeEach } from 'vitest';
import request from 'supertest';
import app from '../src/app';
import { store } from '../src/store/memory-store';

describe('POST /v1/auth/login', () => {
  beforeEach(() => {
    store.reset();
  });

  it('should login with valid credentials', async () => {
    const res = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body).toHaveProperty('expiresAt');
  });

  it('should return 401 for invalid credentials', async () => {
    const res = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'wrong' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });

  it('should return 400 for missing fields', async () => {
    const res = await request(app)
      .post('/v1/auth/login')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.details.fieldErrors).toHaveProperty('email');
    expect(res.body.error.details.fieldErrors).toHaveProperty('password');
  });

  it('should return 401 for non-existent user', async () => {
    const res = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
  });
});

describe('POST /v1/auth/refresh', () => {
  beforeEach(() => {
    store.reset();
  });

  it('should refresh tokens with valid refresh token', async () => {
    const loginRes = await request(app)
      .post('/v1/auth/login')
      .send({ email: 'jane.doe@example.com', password: 'password123' });

    const res = await request(app)
      .post('/v1/auth/refresh')
      .send({ refreshToken: loginRes.body.refreshToken });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('accessToken');
    expect(res.body).toHaveProperty('refreshToken');
    expect(res.body.refreshToken).not.toBe(loginRes.body.refreshToken);
  });

  it('should return 401 for invalid refresh token', async () => {
    const res = await request(app)
      .post('/v1/auth/refresh')
      .send({ refreshToken: 'invalid-token' });

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('should return 400 for missing refresh token', async () => {
    const res = await request(app)
      .post('/v1/auth/refresh')
      .send({});

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});
