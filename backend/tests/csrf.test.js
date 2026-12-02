import { describe, it, expect, vi } from 'vitest';

process.env.DATABASE_URL =
  process.env.DATABASE_URL || 'postgresql://user:pass@localhost:5432/stockpulse_test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-32chars!!';

vi.mock('../src/config/db', () => ({
  prisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]),
    applicationLog: { create: vi.fn().mockResolvedValue({}) },
  },
}));

describe('CSRF token endpoint', () => {
  it('issues a csrf token', async () => {
    const request = (await import('supertest')).default;
    const { createApp } = await import('../src/app.js');
    const app = createApp();
    const res = await request(app).get('/api/csrf-token');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.data.csrfToken).toBe('string');
    expect(res.body.data.csrfToken.length).toBeGreaterThan(10);
  });
});
