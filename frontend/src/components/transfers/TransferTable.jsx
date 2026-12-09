import TransferStatusBadge from "./TransferStatusBadge.jsx";
import { formatUSD } from "../../utils/currency.js";
import { formatDate } from "../../utils/date.js";
import { shortId } from "../../utils/id.js";
import { useApp } from "../../context/AppContext.jsx";

const th = "px-4 py-3 text-xs font-medium text-ink-soft";

export default function TransferTable({ transfers, onSelect }) {
  const { customers, customerId, recipients } = useApp();
  const customerNames = new Map(
    customers.map((customer) => [customer.id.toLowerCase(), customer.name]),
  );
  const recipientNames = new Map(
    recipients.map((recipient) => [recipient.id.toLowerCase(), recipient.name]),
  );
  const activeCustomerName = customers.find((customer) => customer.id === customerId)?.name;
  const getCustomerName = (id) =>
    customerNames.get(String(id).toLowerCase()) || activeCustomerName || "Customer unavailable";
  const getRecipientName = (id) =>
    recipientNames.get(String(id).toLowerCase()) || "Recipient unavailable";

  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50/70">
            <tr>
              <th className={th}>Transfer</th>
              <th className={th}>Customer</th>
              <th className={th}>Recipient</th>
              <th className={`${th} text-right`}>Amount</th>
              <th className={`${th} text-right`}>Fee</th>
              <th className={`${th} text-right`}>Total</th>
              <th className={th}>Status</th>
              <th className={th}>Date</th>
              <th className={`${th} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {transfers.map((t) => (
              <tr key={t.id} className="hover:bg-slate-50/60">
                <td className="px-4 py-3">
                  <button type="button" onClick={() => onSelect(t)} title={t.id} className="font-mono text-xs text-brand-700 hover:underline">
                    {shortId(t.id)}
                  </button>
                </td>
                <td className="px-4 py-3 text-ink-soft">{getCustomerName(t.customerId)}</td>
                <td className="px-4 py-3 text-ink-soft">{getRecipientName(t.recipientId)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{formatUSD(t.amount)}</td>
                <td className="px-4 py-3 text-right tabular-nums text-ink-soft">{formatUSD(t.fee)}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums">{formatUSD(t.total)}</td>
                <td className="px-4 py-3"><TransferStatusBadge status={t.status} /></td>
                <td className="whitespace-nowrap px-4 py-3 text-ink-soft">{formatDate(t.createdAt)}</td>
                <td className="px-4 py-3 text-right">
                  <button type="button" className="btn btn-secondary !px-2.5 !py-1 text-xs" onClick={() => onSelect(t)}>View</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ul className="divide-y divide-slate-100 md:hidden">
        {transfers.map((t) => (
          <li key={t.id}>
            <button type="button" onClick={() => onSelect(t)} className="w-full px-4 py-3.5 text-left hover:bg-slate-50">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-brand-700">{shortId(t.id)}</span>
                <TransferStatusBadge status={t.status} />
              </div>
              <div className="mt-2 flex items-end justify-between gap-3">
                <div>
                  <p className="text-base font-semibold tabular-nums">{formatUSD(t.total)}</p>
                  <p className="text-xs text-ink-soft">{formatUSD(t.amount)} + {formatUSD(t.fee)} fee</p>
                </div>
                <p className="text-xs text-ink-soft">{formatDate(t.createdAt, "d MMM yyyy")}</p>
              </div>
              <p className="mt-1.5 text-xs text-ink-soft">
                Customer {getCustomerName(t.customerId)}
              </p>
              <p className="mt-1 text-xs text-ink-soft">
                Recipient {getRecipientName(t.recipientId)}
              </p>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
