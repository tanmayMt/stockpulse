process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'test-jwt-secret-key-32chars!!';
process.env.CSRF_SECRET = process.env.CSRF_SECRET || 'test-csrf-secret-key-32chars!';
process.env.FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';
process.env.CACHE_TTL_SECONDS = process.env.CACHE_TTL_SECONDS || '60';
process.env.PORT = process.env.PORT || '5000';
// DATABASE_URL must be provided by the environment for integration tests
