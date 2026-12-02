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

  app.listen(env.PORT, () => {
    consoleLog('log', `StockPulse API listening on port ${env.PORT}`);
    consoleLog('log', `Frontend origin allowed: ${env.FRONTEND_URL}`);
  });
}

start();
