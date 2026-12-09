# Wiremit Transfers

## Focus

I focused primarily on backend engineering: a validated transfer API, PostgreSQL constraints, idempotent request handling, and integration tests. I chose this because reliable money movement depends on correctness under invalid, repeated, and concurrent requests. The web client provides a basic interface for using the API.

## Start the API and database

Requirements: Docker Compose. From the repository root:

```powershell
Set-Location backend
Copy-Item .env.example .env
```

Replace the example `DB_PASSWORD` with a local password, then start both services:

```powershell
docker compose up --build
```

PostgreSQL initializes `database/schema.sql` and `database/seed.sql` on first startup. The API is available at `http://localhost:5000`; check `http://localhost:5000/health`. PostgreSQL data persists in a Docker volume.

## Run tests

Install dependencies. On first run, create the separate test database and load the schema mounted into the database container:

```powershell
npm ci
docker compose exec db createdb -U postgres wiremit_transfers_test
docker compose exec db psql -U postgres -d wiremit_transfers_test -f /docker-entrypoint-initdb.d/01-schema.sql
npm test
```

Tests use the separate `wiremit_transfers_test` database. GitHub Actions provisions PostgreSQL, initializes that schema, and runs the backend tests on every push and pull request.

## Next

I would add authenticated customer-level authorization, managed schema migrations, and integration tests against a payment-provider sandbox before production use.
