import { useMemo, useState } from "react";
import { Inbox, Plus, Search } from "lucide-react";
import TransferTable from "../components/transfers/TransferTable.jsx";
import TransferDetails from "../components/transfers/TransferDetails.jsx";
import CustomerGate from "../components/common/CustomerGate.jsx";
import LoadingState from "../components/common/LoadingState.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import { useApp } from "../context/AppContext.jsx";

const STATUSES = ["PENDING", "PAID", "FAILED", "CANCELLED"];

export default function Transfers() {
  const { customerId, setCustomerId, transfers, loading, error, refresh, setNewTransferOpen } = useApp();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...transfers]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .filter((t) => (!status || t.status === status) && (!q || t.id.toLowerCase().includes(q)));
  }, [transfers, query, status]);

  if (!customerId) return <CustomerGate />;
  const filtersActive = query.trim() || status;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
          <label htmlFor="transfer-search" className="sr-only">Search by transfer ID</label>
          <input id="transfer-search" className="input pl-9" placeholder="Search by transfer ID" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div>
          <label htmlFor="status-filter" className="sr-only">Filter by status</label>
          <select id="status-filter" className="input sm:w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
          </select>
        </div>
      </div>

      <section className="card overflow-hidden" aria-label="Transfers">
        {loading && !transfers.length ? (
          <LoadingState rows={6} />
        ) : error ? (
          <ErrorState error={error} onRetry={refresh}>
            {error.status === 404 && <button type="button" className="btn btn-secondary" onClick={() => setCustomerId(null)}>Change customer</button>}
          </ErrorState>
        ) : transfers.length === 0 ? (
          <EmptyState icon={Inbox} title="No transfers yet" description="This customer has no transfers. Create the first one.">
            <button type="button" className="btn btn-primary" onClick={() => setNewTransferOpen(true)}>
              <Plus className="h-4 w-4" aria-hidden="true" /> New transfer
            </button>
          </EmptyState>
        ) : filtered.length === 0 ? (
          <EmptyState icon={Search} title="No matching transfers" description="Nothing matches the current search or status filter.">
            <button type="button" className="btn btn-secondary" onClick={() => { setQuery(""); setStatus(""); }}>Clear filters</button>
          </EmptyState>
        ) : (
          <>
            <TransferTable transfers={filtered} onSelect={setSelected} />
            <p className="border-t border-slate-100 px-4 py-2.5 text-xs text-ink-soft">
              Showing {filtered.length} of {transfers.length} transfers{filtersActive ? " (filtered)" : ""}, newest first.
            </p>
          </>
        )}
      </section>
      {selected && <TransferDetails transfer={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
