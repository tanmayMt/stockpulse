/** Process entrypoint — connect Prisma, then listen on PORT (0.0.0.0 for PaaS). */
const { createApp } = require('./app');
const { env } = require('./config/env');
const { prisma } = require('./config/db');
const { consoleLog } = require('./utils/logger');

async function start() {
  const app = createApp();

  try {
    await prisma.$connect();
    consoleLog('log', 'Database connected');
  } catch (err) {
    consoleLog('error', 'Database connection failed', { message: err.message });
    process.exit(1);
  }

  // Bind 0.0.0.0 so Render's health checks and public routing can reach the process
  const host = process.env.HOST || '0.0.0.0';
  app.listen(env.PORT, host, () => {
    consoleLog('log', `StockPulse API listening on ${host}:${env.PORT}`);
    consoleLog('log', `Frontend origin allowed: ${env.FRONTEND_URL}`);
  });
}

start();
