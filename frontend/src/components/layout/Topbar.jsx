import { useLocation } from "react-router-dom";
import { Menu, Plus, RefreshCw } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";

const TITLES = { "/": "Overview", "/transfers": "Transfers", "/recipients": "Recipients" };
const HEALTH = {
  connected: { label: "Connected", dot: "bg-emerald-500", text: "text-emerald-700" },
  disconnected: { label: "Disconnected", dot: "bg-red-500", text: "text-red-700" },
  checking: { label: "Checking", dot: "bg-amber-400 animate-pulse", text: "text-slate-600" },
};

export default function Topbar({ onMenu }) {
  const { pathname } = useLocation();
  const { customerId, customers, setCustomerId, health, loading, refreshAll, setNewTransferOpen } = useApp();
  const h = HEALTH[health.status];
  const activeCustomer = customers.find((customer) => customer.id === customerId);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
      <button type="button" onClick={onMenu} aria-label="Open navigation" className="rounded-md p-2 text-ink-soft hover:bg-slate-100 lg:hidden">
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>
      <h1 className="text-lg font-semibold">{TITLES[pathname] || "Not found"}</h1>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        {customerId && (
          <div className="hidden items-center gap-2 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs md:flex">
            <span className="text-ink-soft">Customer</span>
            <span className="max-w-40 truncate font-medium text-ink" title={activeCustomer?.name || "Selected customer"}>
              {activeCustomer?.name || "Selected customer"}
            </span>
            <button type="button" onClick={() => setCustomerId(null)} className="font-medium text-brand-700 hover:underline">Switch</button>
          </div>
        )}
        <div className="flex items-center gap-1.5 text-xs font-medium" role="status" aria-live="polite">
          <span className={`h-2 w-2 rounded-full ${h.dot}`} aria-hidden="true" />
          <span className={`hidden sm:inline ${h.text}`}>API {h.label.toLowerCase()}</span>
          <span className="sr-only sm:hidden">API {h.label.toLowerCase()}</span>
          {health.status === "disconnected" && (
            <button type="button" onClick={() => health.check()} className="text-brand-700 hover:underline">Retry</button>
          )}
        </div>
        <button type="button" onClick={refreshAll} aria-label="Refresh data" className="rounded-md p-2 text-ink-soft hover:bg-slate-100">
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} aria-hidden="true" />
        </button>
        <button type="button" className="btn btn-primary" onClick={() => setNewTransferOpen(true)}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">New transfer</span>
          <span className="sr-only sm:hidden">New transfer</span>
        </button>
      </div>
    </header>
  );
}
