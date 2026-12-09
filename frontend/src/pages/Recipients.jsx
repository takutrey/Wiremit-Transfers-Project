import { Users } from "lucide-react";
import CustomerGate from "../components/common/CustomerGate.jsx";
import LoadingState from "../components/common/LoadingState.jsx";
import EmptyState from "../components/common/EmptyState.jsx";
import ErrorState from "../components/common/ErrorState.jsx";
import { useApp } from "../context/AppContext.jsx";
import { useRecipients } from "../hooks/useRecipients.js";

const th = "px-4 py-3 text-xs font-medium text-ink-soft";

export default function Recipients() {
  const { customerId, customers } = useApp();
  const { recipients, recipientsLoading, recipientsError, refreshRecipients } = useRecipients(customerId);
  const customerName = customers.find((customer) => customer.id === customerId)?.name;

  if (!customerId) return <CustomerGate />;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-1">
        <p className="text-sm text-ink-soft">Saved recipients for <span className="font-medium text-ink">{customerName || "selected customer"}</span></p>
        <p className="text-xs text-ink-soft">Recipients are managed by the backend and available when creating a transfer.</p>
      </div>
      <section className="card overflow-hidden" aria-label="Recipients">
        {recipientsLoading && !recipients.length ? (
          <LoadingState />
        ) : recipientsError ? (
          <ErrorState error={recipientsError} onRetry={refreshRecipients} />
        ) : recipients.length === 0 ? (
          <EmptyState icon={Users} title="No recipients yet" description="This customer has no saved recipients available for transfers." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50/70">
                <tr>
                  <th className={th}>Recipient</th>
                  <th className={th}>Account</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recipients.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-medium">{r.name}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-soft">{r.accountNumber}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
