/**
 * Seed stock symbols and metadata only — no fake prices.
 */
require('dotenv').config();
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const SEED_STOCKS = [
  { symbol: 'RELIANCE.NS', companyName: 'Reliance Industries', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'TCS.NS', companyName: 'Tata Consultancy Services', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'INFY.NS', companyName: 'Infosys', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'HDFCBANK.NS', companyName: 'HDFC Bank', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'SBIN.NS', companyName: 'State Bank of India', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'ICICIBANK.NS', companyName: 'ICICI Bank', exchange: 'NSE', currency: 'INR', market: 'IN' },
  { symbol: 'AAPL', companyName: 'Apple Inc.', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
  { symbol: 'MSFT', companyName: 'Microsoft Corporation', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
  { symbol: 'GOOGL', companyName: 'Alphabet Inc.', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
  { symbol: 'NVDA', companyName: 'NVIDIA Corporation', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
  { symbol: 'AMZN', companyName: 'Amazon.com Inc.', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
  { symbol: 'TSLA', companyName: 'Tesla Inc.', exchange: 'NASDAQ', currency: 'USD', market: 'US' },
];

async function main() {
  for (const stock of SEED_STOCKS) {
    await prisma.stock.upsert({
      where: { symbol: stock.symbol },
      update: {
        companyName: stock.companyName,
        exchange: stock.exchange,
        currency: stock.currency,
        market: stock.market,
      },
      create: stock,
    });
  }
  console.log(`Seeded ${SEED_STOCKS.length} stock symbols (metadata only).`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
