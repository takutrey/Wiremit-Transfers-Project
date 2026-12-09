const formatter = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatUSD(value) {
  const n = Number(value);
  return Number.isFinite(n) ? formatter.format(n) : "—";
}
