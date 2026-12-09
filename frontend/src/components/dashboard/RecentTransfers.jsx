import { Link } from "react-router-dom";
import { Inbox } from "lucide-react";
import TransferTable from "../transfers/TransferTable.jsx";
import LoadingState from "../common/LoadingState.jsx";
import EmptyState from "../common/EmptyState.jsx";
import ErrorState from "../common/ErrorState.jsx";
import { useApp } from "../../context/AppContext.jsx";

export default function RecentTransfers({ transfers, loading, error, onSelect, onRetry }) {
  const { setCustomerId } = useApp();
  const recent = [...transfers].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <section className="card overflow-hidden" aria-labelledby="recent-heading">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <h2 id="recent-heading" className="text-base font-semibold">Recent transfers</h2>
        <Link to="/transfers" className="text-sm font-medium text-brand-700 hover:underline">View all transfers</Link>
      </div>
      {loading && !transfers.length ? (
        <LoadingState />
      ) : error ? (
        <ErrorState error={error} onRetry={onRetry}>
          {error.status === 404 && <button type="button" className="btn btn-secondary" onClick={() => setCustomerId(null)}>Change customer</button>}
        </ErrorState>
      ) : recent.length === 0 ? (
        <EmptyState icon={Inbox} title="No transfers yet" description="Transfers you create for this customer will appear here." />
      ) : (
        <TransferTable transfers={recent} onSelect={onSelect} />
      )}
    </section>
  );
}
