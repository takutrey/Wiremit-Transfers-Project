import { useState } from "react";
import { Loader2, UserRound, Users } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";

export default function CustomerGate() {
  const { customers, customersLoading, customersError, reloadCustomers, setCustomerId } = useApp();
  const [selectedId, setSelectedId] = useState("");

  return (
    <div className="card mx-auto mt-8 max-w-xl p-6 sm:p-9">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-700">
        <Users className="h-5 w-5" aria-hidden="true" />
      </div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-700">Wiremit workspace</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">Choose a customer</h2>
      <p className="mt-2 text-sm leading-6 text-ink-soft">
        Select a customer to view their transfer activity and recipients. You can switch customers at any time.
      </p>
      {customersError ? (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert">
          <p className="font-medium">Customers could not be loaded</p>
          <p className="mt-1">{customersError.message}</p>
          <button type="button" className="btn btn-secondary mt-3" onClick={reloadCustomers}>Try again</button>
        </div>
      ) : (
        <div className="mt-6">
          <label htmlFor="gate-customer" className="label">Customer</label>
          <div className="relative">
            <UserRound className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <select
              id="gate-customer"
              className="input pl-9"
              value={selectedId}
              onChange={(event) => setSelectedId(event.target.value)}
              disabled={customersLoading || !customers.length}
            >
              <option value="">{customersLoading ? "Loading customers…" : "Select a customer"}</option>
              {customers.map((customer) => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            className="btn btn-primary mt-4 w-full"
            disabled={customersLoading || !selectedId}
            onClick={() => setCustomerId(selectedId)}
          >
            {customersLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            Open customer workspace
          </button>
          {!customersLoading && customers.length === 0 && !customersError && (
            <p className="mt-3 text-sm text-ink-soft">No customers are available yet.</p>
          )}
        </div>
      )}
    </div>
  );
}
