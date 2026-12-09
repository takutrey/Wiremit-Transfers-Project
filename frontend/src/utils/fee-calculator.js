// Convenience preview only. The backend is the authoritative source for fee and total.
export const MIN_AMOUNT = 10;
export const MAX_AMOUNT = 1000;

export function previewFee(amount) {
  const n = Number(amount);
  if (!Number.isFinite(n) || n < MIN_AMOUNT || n > MAX_AMOUNT) return null;
  const cents = Math.round((n + Number.EPSILON) * 100);
  const feeCents = Math.max(200, Math.round((cents * 3) / 100));
  return { amount: cents / 100, fee: feeCents / 100, total: (cents + feeCents) / 100 };
}
