import { useCallback, useEffect, useRef, useState } from "react";
import { getCustomerRecipients } from "../services/customer.service.js";

export function useRecipients(customerId) {
  const [state, setState] = useState({ data: [], loading: false, error: null });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    if (!customerId) {
      setState({ data: [], loading: false, error: null });
      return;
    }

    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await getCustomerRecipients(customerId);
      if (id === requestId.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (id === requestId.current) setState({ data: [], loading: false, error });
    }
  }, [customerId]);

  useEffect(() => {
    load();
  }, [load]);

  return {
    recipients: state.data,
    recipientsLoading: state.loading,
    recipientsError: state.error,
    refreshRecipients: load,
  };
}
