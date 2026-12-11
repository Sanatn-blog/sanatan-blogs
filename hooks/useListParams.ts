"use client";

import { useSearchParams } from "next/navigation";

/**
 * Filters and page of an admin list, kept in the address so that reloading,
 * going back and sharing a link all show the same list.
 */
export function useListParams() {
  const params = useSearchParams();

  /** Changing a filter goes back to the first page. Empty values are dropped. */
  const change = (changes: Record<string, string | number>) => {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [name, value] of Object.entries(changes)) {
      if (value) next.set(name, String(value));
      else next.delete(name);
    }
    window.history.replaceState(null, "", `?${next}`);
  };

  return {
    get: (name: string) => params.get(name) ?? "",
    page: Math.max(1, Number(params.get("page")) || 1),
    query: params.toString(),
    change,
  };
}
