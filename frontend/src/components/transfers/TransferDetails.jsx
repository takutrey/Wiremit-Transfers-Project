import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import Modal from "../common/Modal.jsx";
import TransferStatusBadge from "./TransferStatusBadge.jsx";
import { getTransfer, cancelTransfer } from "../../services/transfer.service.js";
import { useApp } from "../../context/AppContext.jsx";
import { formatUSD } from "../../utils/currency.js";
import { formatDate } from "../../utils/date.js";

const KNOWN = ["id", "customerId", "recipientId", "amount", "fee", "total", "status", "createdAt", "updatedAt"];
const LABELS = {
  id: "Transfer ID", customerId: "Customer", recipientId: "Recipient", amount: "Amount", fee: "Fee",
  total: "Total payable", status: "Status", createdAt: "Created", updatedAt: "Last updated",
};

function renderValue(key, value) {
  if (key === "amount" || key === "fee" || key === "total") return formatUSD(value);
  if (key === "createdAt" || key === "updatedAt") return formatDate(value, "d MMM yyyy, HH:mm:ss");
  if (key === "status") return <TransferStatusBadge status={value} />;
  if (value !== null && typeof value === "object") return JSON.stringify(value);
  return String(value ?? "—");
}

export default function TransferDetails({ transfer: initial, onClose }) {
  const { refresh, customers, recipients } = useApp();
  const [transfer, setTransfer] = useState(initial);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [confirming, setConfirming] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let alive = true;
    getTransfer(initial.id)
      .then((t) => alive && setTransfer(t))
      .catch((e) => alive && setLoadError(e))
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [initial.id]);

  async function confirmCancel() {
    setCancelling(true);
    try {
      const updated = await cancelTransfer(transfer.id);
      setTransfer(updated);
      toast.success("Transfer cancelled");
      setConfirming(false);
      refresh();
    } catch (e) {
      setConfirming(false);
      if (e.status === 409) {
        toast.error("This transfer can no longer be cancelled", { description: e.message });
        try { setTransfer(await getTransfer(transfer.id)); } catch { /* keep current view */ }
        refresh();
      } else {
        toast.error(e.message);
      }
    } finally {
      setCancelling(false);
    }
  }

  const keys = [...KNOWN.filter((k) => k in transfer), ...Object.keys(transfer).filter((k) => !KNOWN.includes(k))];
  const customerNames = new Map(
    customers.map((customer) => [customer.id.toLowerCase(), customer.name]),
  );
  const recipientNames = new Map(
    recipients.map((recipient) => [recipient.id.toLowerCase(), recipient.name]),
  );

  return (
    <>
      <Modal open onClose={onClose} title="Transfer details" description="Live record from the API">
        {loadError && (
          <p className="mb-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">
            Couldn't refresh this record ({loadError.message}). Showing the last known values.
          </p>
        )}
        <div className="mb-5 rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-ink-soft">Total payable</p>
          <p className="mt-0.5 text-2xl font-semibold tabular-nums">{formatUSD(transfer.total)}</p>
          <p className="mt-1 text-xs text-ink-soft">{formatUSD(transfer.amount)} amount + {formatUSD(transfer.fee)} fee</p>
        </div>
        <dl className="divide-y divide-slate-100 text-sm">
          {keys.map((k) => (
            <div key={k} className="grid grid-cols-3 gap-3 py-2.5">
              <dt className="text-ink-soft">{LABELS[k] || k}</dt>
              <dd className={`col-span-2 break-all ${k === "id" ? "font-mono text-xs" : ""}`}>
                {k === "customerId"
                  ? customerNames.get(String(transfer[k]).toLowerCase()) || "Customer unavailable"
                  : k === "recipientId"
                    ? recipientNames.get(String(transfer[k]).toLowerCase()) || "Recipient unavailable"
                    : renderValue(k, transfer[k])}
              </dd>
            </div>
          ))}
        </dl>
        {loading && <p className="mt-3 text-xs text-ink-soft">Refreshing…</p>}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          {transfer.status === "PENDING" && (
            <button type="button" className="btn btn-danger" onClick={() => setConfirming(true)}>Cancel transfer</button>
          )}
        </div>
      </Modal>

      <Modal open={confirming} onClose={() => !cancelling && setConfirming(false)} title="Cancel this transfer?" size="max-w-md">
        <p className="text-sm text-ink-soft">
          Cancelling transfer <span className="font-mono">{String(transfer.id).slice(0, 8)}</span> cannot be reversed. You would need to
          create a new transfer to send this money.
        </p>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-secondary" disabled={cancelling} onClick={() => setConfirming(false)}>Keep transfer</button>
          <button type="button" className="btn btn-danger" disabled={cancelling} onClick={confirmCancel}>
            {cancelling && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Cancel transfer
          </button>
        </div>
      </Modal>
    </>
  );
}
