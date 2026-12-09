import { api } from "./api.js";

// GET /customers -> { success, data: Customer[] }
export async function getCustomers() {
  const { data } = await api.get("/customers");
  return data.data;
}

// GET /customers/:id/transfers[?status=] -> { success, data: Transfer[] } (newest first)
export async function getCustomerTransfers(customerId, status) {
  const { data } = await api.get(`/customers/${encodeURIComponent(customerId)}/transfers`, {
    params: status ? { status } : undefined,
  });
  return data.data;
}

// GET /customers/:id/recipients -> { success, data: Recipient[] }
export async function getCustomerRecipients(customerId) {
  const { data } = await api.get(
    `/customers/${encodeURIComponent(customerId)}/recipients`,
  );
  return data.data;
}
