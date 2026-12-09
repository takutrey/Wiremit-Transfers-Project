import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useTransfers } from "../hooks/useTransfers.js";
import { useRecipients } from "../hooks/useRecipients.js";
import { useApiHealth } from "../hooks/useApiHealth.js";
import { getCustomers } from "../services/customer.service.js";

const AppContext = createContext(null);
const STORAGE_KEY = "wiremit.customerId";

function readStored() {
  try {
    return localStorage.getItem(STORAGE_KEY) || null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [customerId, setCustomerIdState] = useState(readStored);
  const [customers, setCustomers] = useState([]);
  const [customersLoading, setCustomersLoading] = useState(true);
  const [customersError, setCustomersError] = useState(null);
  const [newTransferOpen, setNewTransferOpen] = useState(false);
  const { transfers, loading, error, refresh } = useTransfers(customerId);
  const recipientState = useRecipients(customerId);
  const health = useApiHealth();

  const loadCustomers = useCallback(async () => {
    setCustomersLoading(true);
    setCustomersError(null);
    try {
      setCustomers(await getCustomers());
    } catch (error) {
      setCustomersError(error);
    } finally {
      setCustomersLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    if (
      !customersLoading &&
      customerId &&
      !customers.some((customer) => customer.id === customerId)
    ) {
      setCustomerIdState(null);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Storage is optional; the in-memory selection is already cleared.
      }
    }
  }, [customerId, customers, customersLoading]);

  const setCustomerId = useCallback((id) => {
    setCustomerIdState(id);
    try {
      if (id) localStorage.setItem(STORAGE_KEY, id);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const refreshAll = useCallback(() => {
    health.check();
    refresh();
  }, [health, refresh]);

  const value = {
    customerId, setCustomerId,
    customers, customersLoading, customersError, reloadCustomers: loadCustomers,
    ...recipientState,
    transfers, loading, error, refresh, refreshAll,
    health, newTransferOpen, setNewTransferOpen,
  };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => useContext(AppContext);
