import { useCallback, useEffect, useState } from "react";
import { getHealth } from "../services/health.service.js";

export function useApiHealth() {
  const [status, setStatus] = useState("checking");

  const check = useCallback(async (silent = false) => {
    if (!silent) setStatus("checking");
    try {
      await getHealth();
      setStatus("connected");
    } catch {
      setStatus("disconnected");
    }
  }, []);

  useEffect(() => {
    check();
    const id = setInterval(() => check(true), 30000);
    return () => clearInterval(id);
  }, [check]);

  return { status, check };
}
