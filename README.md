# Wiremit Transfers Backend

A Node.js, Express, PostgreSQL and Sequelize API for creating and managing international-style customer transfers.

## Stack

Node.js, Express, PostgreSQL, Sequelize, Zod, Jest, Supertest, Swagger, CORS and Docker Compose.

## Setup

Requirements: Node.js 20+, npm and PostgreSQL 14+.

```powershell
npm install
Copy-Item .env.example .env
```

Create the development and test databases, then apply the schema:

```sql
CREATE DATABASE wiremit_transfers;
CREATE DATABASE wiremit_transfers_test;
```

```powershell
psql -d wiremit_transfers -f database/schema.sql
psql -d wiremit_transfers -f database/seed.sql
npm start
```

Set `DB_PASSWORD` and `CORS_ORIGINS` in `.env`. `.env` is never committed.

## API

- `GET /health` - verifies PostgreSQL connectivity.
- `POST /transfers` - creates PENDING transfer; requires `Idempotency-Key`.
- `GET /transfers/:id` - retrieves a transfer.
- `PATCH /transfers/:id/cancel` - atomically cancels a PENDING transfer.
- `GET /customers/:id/transfers?status=PENDING` - lists newest transfers, optionally filtered.

## Fee calculation

Amounts are converted to integer cents. The 3% fee is rounded to the nearest cent using `Math.round`; the USD 2 minimum is then applied. The minimum and maximum amounts are USD 10 and USD 1,000.

## Idempotency

The `Idempotency-Key` header is required. Valid retries for the same customer, key and payload return the original transfer. Reusing a key with different customer, recipient or amount details returns 409 Conflict. Invalid requests do not reserve a key. The database unique index on `(customer_id, idempotency_key)` provides the final concurrency safeguard.

## Concurrency

Creation uses a short explicit transaction and customer/recipient validation. Database uniqueness handles simultaneous inserts. Cancellation uses a conditional `UPDATE ... WHERE id = ? AND status = 'PENDING'`; only one concurrent request can affect a row. Errors always trigger transaction rollback.

## CORS

`CORS_ORIGINS` accepts a comma-separated origin list. Originless curl/server requests are allowed. Browser origins outside the list are rejected.

## Tests

```powershell
npm test
npm run test:coverage
```

Tests use `wiremit_transfers_test`, never the development or production database.

## Docker

```powershell
docker compose up --build
```

The PostgreSQL data volume persists data. Initial PostgreSQL setup automatically runs `database/schema.sql` and `database/seed.sql`.

## SQL deliverables

`database/schema.sql` defines constraints and indexes, `database/seed.sql` provides realistic sample data, and `database/queries.sql` contains pending-transfer, monthly totals and no-transfer customer queries.
