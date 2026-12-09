import { format, isValid } from "date-fns";
export function formatDate(value, pattern = "d MMM yyyy, HH:mm") {
  if (!value) return "—";
  const d = new Date(value);
  return isValid(d) ? format(d, pattern) : "—";
}
