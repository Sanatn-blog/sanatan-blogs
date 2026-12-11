"use client";

import { useCallback, useEffect, useState } from "react";
import { callApi } from "@/lib/callApi";

/**
 * Loads a URL as the logged-in user, and again when the URL changes. Answers
 * that arrive after a newer request are dropped.
 */
export function useLoad<T>(url: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{
    key: string;
    data?: T;
    error?: string;
  }>();
  const key = `${attempt} ${url}`;

  useEffect(() => {
    let current = true;
    callApi<T>(url).then(
      (data) => current && setResult({ key, data }),
      (error: Error) => {
        console.error(`${url}:`, error);
        if (current) setResult({ key, error: error.message });
      },
    );
    return () => {
      current = false;
    };
  }, [url, key]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);

  const fresh = result?.key === key;
  return {
    /** Undefined until loaded, and again while a new URL loads. */
    data: fresh ? result.data : undefined,
    /** Like `data`, but kept while the next answer loads. */
    latest: result?.data,
    error: fresh ? result.error : undefined,
    loading: !fresh,
    reload,
  };
}
