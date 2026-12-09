# Wiremit Transfers - Frontend

React + Vite + Tailwind client for the Wiremit transfers API.

## Run locally
```bash
npm install
npm run dev
npm run build
```

Configure `VITE_API_BASE_URL` when the backend is not at `http://localhost:5000`.
Set `VITE_SWAGGER_URL` to override the API documentation link. The backend permits
the default Vite origins outside production; set `CORS_ORIGINS` to a comma-separated
allowlist for other origins and in production.

## Backend endpoints used
| Purpose | Request |
|---|---|
| Health | `GET /api/health` |
| Customers | `GET /customers` |
| Customer recipients | `GET /customers/:id/recipients` |
| Create transfer | `POST /transfers` (header `Idempotency-Key`, body `{customerId, recipientId, amount}`) |
| Transfer detail | `GET /transfers/:id` |
| Cancel | `PATCH /transfers/:id/cancel` (409 if not PENDING) |
| Customer transfers | `GET /customers/:id/transfers[?status=]` |

Responses: `{ success: true, data }`. Errors: `{ success: false, message, statusCode, details? }`.

## Customer and recipient selection
The customer selector displays customer names and submits their IDs. After selecting
a customer, recipient options are loaded from that customer's saved recipients and
display recipient names and account numbers while submitting recipient IDs. The
customer workspace and transfer list are scoped to one selected customer because
the API does not expose a global transfer listing.

## Idempotency
A UUID key is generated per submission and kept while the outcome is unknown (network error, timeout, 5xx), so
retrying the same payload reuses it. It is cleared on confirmed success or on a definitive 4xx answer, and a changed
payload or "New transfer" always gets a fresh key. Double-clicks are blocked by an in-flight guard.
