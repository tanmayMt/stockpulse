/**
 * Authentication domain service.
 *
 * Libraries:
 * - bcrypt — one-way password hashing (cost factor SALT_ROUNDS)
 * - jsonwebtoken — signed JWT access tokens (HS256 via JWT_SECRET)
 * - Prisma — User persistence in PostgreSQL (Neon)
 *
 * Security notes:
 * - passwordHash is never returned to clients (sanitizeUser)
 * - Login uses the same error for unknown email and bad password (enumeration resistance)
 * - Tokens carry `sub` (user id) + email; expiry comes from JWT_EXPIRES_IN
 */
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { prisma } = require('../config/db');
const { env } = require('../config/env');
const { AppError } = require('../utils/AppError');

/** bcrypt work factor — higher = slower hashes (better against brute force). */
const SALT_ROUNDS = 12;

/** Strip secrets before any API response. */
function sanitizeUser(user) {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function register({ fullName, email, password }) {
  const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
  }

  // Store only the hash — plaintext password never leaves this call stack
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await prisma.user.create({
    data: {
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      passwordHash,
    },
  });

  return sanitizeUser(user);
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
  if (!user) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  // Stateless session: client presents this JWT on later requests (cookie and/or Bearer)
  const token = jwt.sign({ sub: user.id, email: user.email }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });

  return { user: sanitizeUser(user), token };
}

async function getUserById(id) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) throw new AppError('User not found.', 404, 'NOT_FOUND');
  return sanitizeUser(user);
}

/** Verify signature + expiry; map crypto failures to a client-safe 401. */
function verifyToken(token) {
  try {
    return jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError('Session expired or invalid. Please log in again.', 401, 'UNAUTHORIZED');
  }
}

module.exports = {
  register,
  login,
  getUserById,
  verifyToken,
  sanitizeUser,
};
