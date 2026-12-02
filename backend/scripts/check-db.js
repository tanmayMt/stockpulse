require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

async function main() {
  const prisma = new PrismaClient();
  try {
    await prisma.$connect();
    const rows = await prisma.$queryRaw`SELECT current_database() AS db, current_user AS usr`;
    console.log('CONNECTED', rows);
  } catch (err) {
    console.error('FAIL', err.message);
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
