"use client";

import { useCallback, useState } from "react";
import toast from "react-hot-toast";

/** Runs one change at a time and says how it went. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  /** Resolves to whether it worked. Failures end up in `error`. */
  const run = async (work: () => Promise<unknown>, success: string) => {
    setBusy(true);
    setError("");
    try {
      await work();
      toast.success(success);
      return true;
    } catch (error) {
      setError((error as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const clearError = useCallback(() => setError(""), []);

  return { run, busy, error, clearError };
}
