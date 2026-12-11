"use client";

import { useEffect, useRef } from "react";

/** Counts a view from the browser, so crawlers and prefetches do not add any. */
export default function ViewCounter({ articleId }: { articleId: string }) {
  const counted = useRef<string>(undefined);

  useEffect(() => {
    if (counted.current === articleId) return;
    counted.current = articleId;
    fetch(`/api/blogs/${articleId}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, [articleId]);

  return null;
}
