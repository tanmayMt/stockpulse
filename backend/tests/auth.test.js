import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import request from 'supertest';
import { PrismaClient } from '@prisma/client';

// Only run when explicitly enabled with a real database
const runAuthIntegration = process.env.RUN_AUTH_INTEGRATION === 'true' && Boolean(process.env.DATABASE_URL);

describe.skipIf(!runAuthIntegration)('Auth API', () => {
  let app;
  let prisma;
  const email = `test_${Date.now()}@example.com`;
  const password = 'Password1';

  beforeAll(async () => {
    const mod = await import('../src/app.js');
    app = mod.createApp();
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await prisma.user.deleteMany({ where: { email } });
    await prisma.$disconnect();
  });

  async function csrfAgent() {
    const agent = request.agent(app);
    const csrfRes = await agent.get('/api/csrf-token');
    const token = csrfRes.body.data.csrfToken;
    return { agent, token };
  }

  it('registers a new user', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/register')
      .set('X-CSRF-Token', token)
      .send({
        fullName: 'Test User',
        email,
        password,
        confirmPassword: password,
      });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe(email);
  });

  it('prevents duplicate registration', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/register')
      .set('X-CSRF-Token', token)
      .send({
        fullName: 'Test User',
        email,
        password,
        confirmPassword: password,
      });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('EMAIL_EXISTS');
  });

  it('logs in with valid credentials', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', token)
      .send({ email, password, rememberMe: true });
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe(email);
    expect(res.headers['set-cookie']).toBeTruthy();
  });

  it('rejects invalid credentials', async () => {
    const { agent, token } = await csrfAgent();
    const res = await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', token)
      .send({ email, password: 'WrongPass1' });
    expect(res.status).toBe(401);
  });

  it('returns current user with cookie', async () => {
    const { agent, token } = await csrfAgent();
    await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', token)
      .send({ email, password });
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe(email);
  });

  it('logs out and clears session', async () => {
    const { agent, token } = await csrfAgent();
    await agent
      .post('/api/auth/login')
      .set('X-CSRF-Token', token)
      .send({ email, password });
    const csrf2 = await agent.get('/api/csrf-token');
    const logout = await agent
      .post('/api/auth/logout')
      .set('X-CSRF-Token', csrf2.body.data.csrfToken);
    expect(logout.status).toBe(200);
    const me = await agent.get('/api/auth/me');
    expect(me.status).toBe(401);
  });
});
