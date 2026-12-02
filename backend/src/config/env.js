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
  CSRF_SECRET: z.string().min(16).optional(),
});

function loadEnv() {
  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
    throw new Error(`Invalid environment configuration: ${details}`);
  }

  const env = parsed.data;
  const isProd = env.NODE_ENV === 'production';

  return {
    ...env,
    isProd,
    isTest: env.NODE_ENV === 'test',
    cookieSecure: env.COOKIE_SECURE ?? isProd,
    csrfSecret: env.CSRF_SECRET || env.JWT_SECRET,
  };
}

const env = loadEnv();

module.exports = { env, loadEnv };
