# Database schema

PostgreSQL models managed by Prisma (`backend/prisma/schema.prisma`).

## ER diagram

```mermaid
erDiagram
  User ||--o{ Watchlist : owns
  Stock ||--o{ Watchlist : listed_in
  Stock ||--o{ StockPriceHistory : has

  User {
    string id PK
    string fullName
    string email UK
    string passwordHash
    datetime createdAt
    datetime updatedAt
  }

  Stock {
    string id PK
    string symbol UK
    string companyName
    string exchange
    string currency
    string market
    decimal latestPrice
    decimal priceChange
    decimal percentageChange
    datetime quoteTimestamp
    datetime lastFetchedAt
  }

  Watchlist {
    string id PK
    string userId FK
    string stockId FK
    datetime createdAt
  }

  StockPriceHistory {
    string id PK
    string stockId FK
    datetime timestamp
    string interval
    decimal open
    decimal high
    decimal low
    decimal close
    bigint volume
  }

  ApplicationLog {
    string id PK
    string eventType
    string status
    string message
    datetime createdAt
  }
```

## Constraints and indexes

- `User.email` unique
- `Stock.symbol` unique
- `Watchlist (userId, stockId)` composite unique
- `StockPriceHistory (stockId, timestamp, interval)` composite unique
- Financial amounts stored as `Decimal`
- Application logs never store passwords or tokens

## Seed data

`prisma/seed.js` upserts popular Indian/US symbols with metadata only — **no fabricated prices**.
