import { useCallback, useEffect, useRef, useState } from "react";
import { getCustomerTransfers } from "../services/customer.service.js";

export function useTransfers(customerId) {
  const [state, setState] = useState({ data: [], loading: false, error: null });
  const requestId = useRef(0);

  const load = useCallback(async () => {
    const id = ++requestId.current;
    if (!customerId) {
      setState({ data: [], loading: false, error: null });
      return;
    }
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const data = await getCustomerTransfers(customerId);
      if (id === requestId.current) setState({ data, loading: false, error: null });
    } catch (error) {
      if (id === requestId.current) setState({ data: [], loading: false, error });
    }
  }, [customerId]);

  useEffect(() => {
    load();
  }, [load]);

  return { transfers: state.data, loading: state.loading, error: state.error, refresh: load };
}
