import { useMemo, useState } from "react";
import { ArrowLeftRight, CheckCircle2, Clock, Info, Landmark } from "lucide-react";
import SummaryCard from "../components/dashboard/SummaryCard.jsx";
import RecentTransfers from "../components/dashboard/RecentTransfers.jsx";
import TransferDetails from "../components/transfers/TransferDetails.jsx";
import CustomerGate from "../components/common/CustomerGate.jsx";
import { useApp } from "../context/AppContext.jsx";
import { formatUSD } from "../utils/currency.js";

export default function Dashboard() {
  const { customerId, customers, transfers, loading, error, refresh } = useApp();
  const [selected, setSelected] = useState(null);
  const customerName = customers.find((customer) => customer.id === customerId)?.name;

  const stats = useMemo(() => {
    const count = (s) => transfers.filter((t) => t.status === s).length;
    const fees = transfers.filter((t) => t.status === "PENDING" || t.status === "PAID").reduce((sum, t) => sum + Number(t.fee || 0), 0);
    return { total: transfers.length, pending: count("PENDING"), paid: count("PAID"), fees };
  }, [transfers]);

  if (!customerId) return <CustomerGate />;
  const initialLoad = loading && !transfers.length;

  return (
    <div className="space-y-6">
      <div className="flex gap-2.5 rounded-lg border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <p>
          Figures are derived from the {transfers.length} transfer{transfers.length === 1 ? "" : "s"} retrieved for{" "}
          <span className="font-medium">{customerName || "the selected customer"}</span>. The API has no aggregate endpoint.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <SummaryCard label="Total transfers" value={stats.total} hint="All retrieved records" icon={ArrowLeftRight} loading={initialLoad} />
        <SummaryCard label="Pending transfers" value={stats.pending} hint="Awaiting completion" icon={Clock} loading={initialLoad} />
        <SummaryCard label="Completed transfers" value={stats.paid} hint="Status PAID" icon={CheckCircle2} loading={initialLoad} />
        <SummaryCard label="Total transfer fees" value={formatUSD(stats.fees)} hint="Pending and paid transfers" icon={Landmark} loading={initialLoad} />
      </div>

      <RecentTransfers transfers={transfers} loading={loading} error={error} onSelect={setSelected} onRetry={refresh} />
      {selected && <TransferDetails transfer={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
