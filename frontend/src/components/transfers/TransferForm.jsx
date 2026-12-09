import { useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { transferSchema } from "../../schemas/transfer.schema.js";
import { createTransfer } from "../../services/transfer.service.js";
import { useRecipients } from "../../hooks/useRecipients.js";
import { previewFee } from "../../utils/fee-calculator.js";
import { formatUSD } from "../../utils/currency.js";
import { useApp } from "../../context/AppContext.jsx";
import TransferStatusBadge from "./TransferStatusBadge.jsx";

const FIELDS = ["customerId", "recipientId", "amount"];

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-ink-soft">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function TransferForm({ onClose }) {
  const { customerId: activeCustomer, customers, customersError, setCustomerId, refresh } = useApp();
  const [serverError, setServerError] = useState(null);
  const [result, setResult] = useState(null);
  // Holds the idempotency key for the in-flight/unconfirmed submission + the payload it belongs to.
  const pending = useRef(null);
  const inFlight = useRef(false);

  const { register, handleSubmit, watch, setValue, setError, reset, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(transferSchema),
    defaultValues: { customerId: activeCustomer || "", recipientId: "", amount: "" },
    mode: "onTouched",
  });

  const watchedCustomer = watch("customerId");
  const preview = previewFee(watch("amount"));
  const { recipients, recipientsLoading, recipientsError } = useRecipients(watchedCustomer);

  async function onSubmit(values) {
    if (inFlight.current) return; // guard against double submits
    inFlight.current = true;
    setServerError(null);

    // Same payload as an unconfirmed earlier attempt -> reuse its key. Different payload -> new intentional transfer, new key.
    const signature = `${values.customerId}|${values.recipientId}|${values.amount}`;
    if (!pending.current || pending.current.signature !== signature) {
      pending.current = { key: crypto.randomUUID(), signature };
    }

    try {
      const transfer = await createTransfer(
        { customerId: values.customerId, recipientId: values.recipientId, amount: values.amount },
        pending.current.key,
      );
      pending.current = null; // confirmed success: key is spent
      setResult(transfer);
      toast.success("Transfer created", { description: `Total payable ${formatUSD(transfer.total)}` });
      if (values.customerId !== activeCustomer) setCustomerId(values.customerId);
      else refresh();
    } catch (err) {
      // A definitive answer from the server (4xx) means the attempt is settled; network errors / 5xx are unknown, keep the key.
      const unknownOutcome = err.isNetwork || (err.status && err.status >= 500);
      if (!unknownOutcome) pending.current = null;
      setServerError(err);
      err.details?.forEach((d) => FIELDS.includes(d.field) && setError(d.field, { message: d.message }));
      toast.error(err.message);
    } finally {
      inFlight.current = false;
    }
  }

  function startNew() {
    pending.current = null;
    setResult(null);
    setServerError(null);
    reset({ customerId: watchedCustomer, recipientId: "", amount: "" });
  }

  if (result) {
    return (
      <div>
        <div className="flex items-center gap-2 text-emerald-700">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <p className="font-semibold">Transfer created</p>
        </div>
        <p className="mt-1 text-sm text-ink-soft">Fee and total below are the values returned by the server.</p>
        <dl className="mt-4 divide-y divide-slate-100 rounded-lg border border-slate-200 text-sm">
          {[["Transfer ID", <span key="i" className="break-all font-mono text-xs">{result.id}</span>],
            ["Amount", formatUSD(result.amount)], ["Fee", formatUSD(result.fee)],
            ["Total payable", <strong key="t">{formatUSD(result.total)}</strong>],
            ["Status", <TransferStatusBadge key="s" status={result.status} />]].map(([k, v]) => (
            <div key={k} className="flex items-center justify-between gap-4 px-4 py-2.5"><dt className="text-ink-soft">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button type="button" className="btn btn-secondary" onClick={onClose}>Close</button>
          <button type="button" className="btn btn-primary" onClick={startNew}>New transfer</button>
        </div>
      </div>
    );
  }

  const err = (name) => (errors[name] ? { "aria-invalid": true, "aria-describedby": `${name}-err` } : {});
  const bad = (name) => (errors[name] ? " !border-red-400" : "");

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {serverError && (
        <div role="alert" className="flex gap-2.5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-medium">{serverError.message}</p>
            {serverError.isNetwork && (
              <p className="mt-1 text-red-700">The outcome is unknown. Submitting again retries the same transfer with the same idempotency key, so it can't be created twice.</p>
            )}
            {serverError.status >= 500 && !serverError.isNetwork && (
              <p className="mt-1 text-red-700">Submitting again retries the same transfer safely with the same idempotency key.</p>
            )}
          </div>
        </div>
      )}

      <Field
        id="tf-customer"
        label="Customer"
        error={errors.customerId?.message}
        hint={customersError?.message}
      >
        <select
          id="tf-customer"
          className={`input${bad("customerId")}`}
          disabled={!customers.length}
          {...err("customerId")}
          {...register("customerId", { onChange: () => setValue("recipientId", "") })}
        >
          <option value="">Select a customer</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>{customer.name}</option>
          ))}
        </select>
      </Field>

      <Field
        id="tf-recipient" label="Recipient" error={errors.recipientId?.message}
        hint={recipientsError ? recipientsError.message : "Choose one of this customer's saved recipients."}
      >
        <select
          id="tf-recipient"
          className={`input${bad("recipientId")}`}
          disabled={!watchedCustomer || recipientsLoading || recipients.length === 0}
          {...err("recipientId")}
          {...register("recipientId")}
        >
          <option value="">
            {recipientsLoading
              ? "Loading recipients…"
              : recipients.length
                ? "Select a recipient"
                : watchedCustomer
                  ? "No recipients available"
                  : "Select a customer first"}
          </option>
          {recipients.map((recipient) => (
            <option key={recipient.id} value={recipient.id}>
              {recipient.name} · {recipient.accountNumber}
            </option>
          ))}
        </select>
      </Field>

      <Field id="tf-amount" label="Amount (USD)" error={errors.amount?.message} hint="Between USD 10 and USD 1,000.">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-ink-soft">$</span>
          <input
            id="tf-amount" inputMode="decimal" autoComplete="off" placeholder="0.00"
            className={`input pl-7 tabular-nums${bad("amount")}`} {...err("amount")} {...register("amount")}
          />
        </div>
      </Field>

      <div className="rounded-lg bg-slate-50 p-4 text-sm" aria-live="polite">
        <p className="mb-2 text-xs text-ink-soft">Estimate. The server calculates the final fee and total.</p>
        {[["Transfer amount", preview?.amount], ["Transfer fee (3%, min $2)", preview?.fee], ["Total payable", preview?.total]].map(([label, val], i) => (
          <div key={label} className={`flex justify-between py-1 ${i === 2 ? "mt-1 border-t border-slate-200 pt-2 font-semibold" : ""}`}>
            <span className={i === 2 ? "" : "text-ink-soft"}>{label}</span>
            <span className="tabular-nums">{val === undefined || val === null ? "—" : formatUSD(val)}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isSubmitting ? "Sending…" : serverError?.isNetwork || serverError?.status >= 500 ? "Retry transfer" : "Create transfer"}
        </button>
      </div>
    </form>
  );
}
