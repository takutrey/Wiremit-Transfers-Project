import { api } from "./api.js";

// Backend route: GET /api/health -> { success, message, environment }
export async function getHealth() {
  const { data } = await api.get("/api/health", { timeout: 5000 });
  return data;
}
