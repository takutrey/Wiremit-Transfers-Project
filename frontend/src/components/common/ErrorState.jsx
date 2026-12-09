import { AlertTriangle, RefreshCw } from "lucide-react";
import EmptyState from "./EmptyState.jsx";

export default function ErrorState({ error, onRetry, children }) {
  const title = error?.isNetwork ? "Can't reach the API" : "Something went wrong";
  return (
    <EmptyState icon={AlertTriangle} title={title} description={error?.message || "Unexpected error."}>
      {onRetry && (
        <button type="button" className="btn btn-secondary" onClick={onRetry}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" /> Try again
        </button>
      )}
      {children}
    </EmptyState>
  );
}
