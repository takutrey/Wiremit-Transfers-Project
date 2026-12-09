import { api } from "./api.js";

// POST /transfers  (requires Idempotency-Key header) -> 201 { success, data }
export async function createTransfer(payload, idempotencyKey) {
  const { data } = await api.post("/transfers", payload, { headers: { "Idempotency-Key": idempotencyKey } });
  return data.data;
}

// GET /transfers/:id
export async function getTransfer(id) {
  const { data } = await api.get(`/transfers/${encodeURIComponent(id)}`);
  return data.data;
}

// PATCH /transfers/:id/cancel -> 200 { success, data } | 409 when not PENDING
export async function cancelTransfer(id) {
  const { data } = await api.patch(`/transfers/${encodeURIComponent(id)}/cancel`);
  return data.data;
}
