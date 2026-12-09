const STYLES = {
  PENDING: { cls: "bg-amber-50 text-amber-700 ring-amber-600/20", dot: "bg-amber-500", label: "Pending" },
  PAID: { cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", dot: "bg-emerald-500", label: "Paid" },
  FAILED: { cls: "bg-red-50 text-red-700 ring-red-600/20", dot: "bg-red-500", label: "Failed" },
  CANCELLED: { cls: "bg-slate-100 text-slate-600 ring-slate-500/20", dot: "bg-slate-400", label: "Cancelled" },
};

export default function TransferStatusBadge({ status }) {
  const s = STYLES[status] || STYLES.CANCELLED;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} aria-hidden="true" />
      {STYLES[status] ? s.label : status || "Unknown"}
    </span>
  );
}
