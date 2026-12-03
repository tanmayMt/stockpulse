/**
 * Typed environment loading with Zod.
 * Fails fast on boot if required secrets / DB URLs are missing or invalid.
 */
const { z } = require('zod');
require('dotenv').config();

const envSchema = z.object({
  PORT: z.coerce.number().default(5000),
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  JWT_SECRET: z.string().min(16, 'JWT_SECRET must be at least 16 characters'),
  JWT_EXPIRES_IN: z.string().default('1d'),
  FRONTEND_URL: z.string().url().default('http://localhost:3000'),
  CACHE_TTL_SECONDS: z.coerce.number().positive().default(60),
  COOKIE_SECURE: z
    .string()
    .optional()
    .transform((v) => (v === undefined ? undefined : v === 'true')),
  COOKIE_SAMESITE: z.enum(['lax', 'none', 'strict']).optional(),
  CSRF_SECRET: z.string().min(16).optional(),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const data = parsed.data;
  const isProd = data.NODE_ENV === 'production';
  const cookieSecure = data.COOKIE_SECURE ?? isProd;
  // Prefer same-site "lax" when frontend proxies /api (first-party cookies).
  // Use "none" only for true cross-site API calls (requires Secure).
  const cookieSameSite = data.COOKIE_SAMESITE || (isProd ? 'none' : 'lax');

  if (cookieSameSite === 'none' && !cookieSecure) {
    throw new Error('COOKIE_SAMESITE=none requires COOKIE_SECURE=true');
  }

  return {
    ...data,
    isProd,
    isTest: data.NODE_ENV === 'test',
    cookieSecure,
    cookieSameSite,
    // CSRF HMAC key — falls back to JWT_SECRET when CSRF_SECRET is unset
    csrfSecret: data.CSRF_SECRET || data.JWT_SECRET,
  };
}

const env = loadEnv();

module.exports = { env, loadEnv };
