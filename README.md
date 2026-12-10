# Wiremit Transfers

## Focus

I focused primarily on backend engineering: a validated transfer API, PostgreSQL constraints, idempotent request handling, and integration tests. I chose this because reliable money movement depends on correctness under invalid, repeated, and concurrent requests. The web client provides a basic interface for using the API.

## Requirements

- Docker Desktop or Docker Engine with Docker Compose
- Node.js 20 or newer, if running the frontend or tests locally

## Start the API and PostgreSQL with Docker

From the repository root:

```powershell
Set-Location backend
Copy-Item .env.example .env
```

Replace the example `DB_PASSWORD` in `backend/.env` with a local password. With the example environment file, the API is available on port `5000` and PostgreSQL on port `5432`.

```powershell
docker compose up --build
```

PostgreSQL initializes `database/schema.sql` and `database/seed.sql` on its first startup. PostgreSQL data persists in the `postgres_data` Docker volume.

Useful URLs:

- API health: `http://localhost:5000/health`
- API: `http://localhost:5000`

Stop the services with:

```powershell
docker compose down
```

To discard the database and recreate the sample data:

```powershell
docker compose down -v
docker compose up --build
```

If `APP_PORT` is changed in `backend/.env`, use that port instead of `5000`.

## Run the frontend

In a new terminal, from the repository root:

```powershell
Set-Location frontend
npm ci
npm run dev
```

The Vite development server is normally available at `http://localhost:5173`.

Set `VITE_API_BASE_URL` in `frontend/.env` to the API's public URL. For the default Docker configuration, use:

```text
VITE_API_BASE_URL=http://localhost:5000
```

The frontend can create transfers, cancel pending transfers, list customer transfers, and filter them by status.

## Run tests

The test suite requires PostgreSQL. When running tests against Docker, start the database first:

```powershell
Set-Location backend
npm ci
docker compose up db -d
docker compose exec db createdb -U postgres wiremit_transfers_test
docker compose exec db psql -U postgres -d wiremit_transfers_test -f /docker-entrypoint-initdb.d/01-schema.sql
npm test
```

The test configuration appends `_test` to `DB_NAME`, so `DB_NAME=wiremit_transfers` uses `wiremit_transfers_test`. GitHub Actions provisions PostgreSQL, initializes the schema, and runs the backend unit and integration tests on every push and pull request.

## API assumptions

- `POST /transfers` requires an `Idempotency-Key` header in addition to `customerId`, `recipientId`, and `amount`. This prevents duplicate submissions and retries.
- `amount` must be a number between USD 10 and USD 1,000.
- Fees are rounded to the nearest cent, with a minimum fee of USD 2.00.
- Unknown customers and mismatched recipients are reported as `404`; invalid request fields are reported as `400`.

Example transfer request:

```powershell
$body = @{
  customerId = "10000000-0000-4000-8000-000000000001"
  recipientId = "20000000-0000-4000-8000-000000000001"
  amount = 100
} | ConvertTo-Json

Invoke-RestMethod `
  -Uri "http://localhost:5000/transfers" `
  -Method Post `
  -Headers @{ "Idempotency-Key" = "presentation-transfer-001" } `
  -ContentType "application/json" `
  -Body $body
```

Adjust the URL to the configured `APP_PORT` when it differs from `5000`.

## SQL queries

From the repository root, copy the query file into the running database container and execute it:

```powershell
docker compose -f backend/docker-compose.yml cp backend/database/queries.sql db:/tmp/queries.sql
docker compose -f backend/docker-compose.yml exec db psql -U postgres -d wiremit_transfers -f /tmp/queries.sql
```

Replace `wiremit_transfers` with the `DB_NAME` value in `backend/.env` if you changed it.

## Next

I would add authenticated customer-level authorization, managed schema migrations, and integration tests against a payment-provider sandbox before production use.
