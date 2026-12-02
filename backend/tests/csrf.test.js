import { describe, it, expect, vi } from 'vitest';

process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://user:pass@localhost:5432/stockpulse_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-32chars!!';
process.env.CSRF_SECRET = process.env.CSRF_SECRET || 'test-csrf-secret-key-32chars!';

vi.mock('../src/config/db', () => ({
  prisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    applicationLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

describe('CSRF token endpoint', () => {
  it('issues a signed csrf token and accepts it on mutating routes', async () => {
    const request = (await import('supertest')).default;
    const { createApp } = await import('../src/app.js');
    const app = createApp();

    const csrfRes = await request(app).get('/api/csrf-token');
    expect(csrfRes.status).toBe(200);
    expect(typeof csrfRes.body.data.csrfToken).toBe('string');
    expect(csrfRes.body.data.csrfToken.split('.').length).toBe(3);

    const denied = await request(app).post('/api/auth/logout');
    expect(denied.status).toBe(403);
    expect(denied.body.error.code).toBe('CSRF_INVALID');

    // logout still needs auth, but CSRF should pass first — 401 means CSRF accepted
    const withToken = await request(app)
      .post('/api/auth/logout')
      .set('X-CSRF-Token', csrfRes.body.data.csrfToken);
    expect(withToken.status).toBe(401);
  });
});
