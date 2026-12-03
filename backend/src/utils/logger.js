/**
 * Lightweight logging helpers.
 * ApplicationLog rows are for ops visibility — never write passwords/tokens.
 */
const { prisma } = require('../config/db');

async function logEvent(eventType, status, message) {
  // Never log passwords, tokens, or secrets
  if (process.env.NODE_ENV === 'test') return;
  const safeMessage = String(message || '').slice(0, 2000);
  try {
    await prisma.applicationLog.create({
      data: { eventType, status, message: safeMessage },
    });
  } catch (err) {
    console.error('[ApplicationLog] failed to persist:', err.message);
  }
}

function consoleLog(level, message, meta) {
  const payload = meta ? ` ${JSON.stringify(meta)}` : '';
  // eslint-disable-next-line no-console
  console[level](`[${new Date().toISOString()}] ${message}${payload}`);
}

module.exports = { logEvent, consoleLog };
