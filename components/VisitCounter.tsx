"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ADMIN_TOKEN, isAdminPath } from "@/lib/adminSession";

/**
 * Counts every page that is opened, for the analytics in the admin panel. It
 * sets no cookie. Browsers logged in to the admin panel are left out.
 */
export default function VisitCounter() {
  const pathname = usePathname();
  const counted = useRef<string>(undefined);

  useEffect(() => {
    if (counted.current === pathname) return;
    counted.current = pathname;
    if (isAdminPath(pathname) || localStorage.getItem(ADMIN_TOKEN)) return;
    fetch("/api/visit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, referrer: document.referrer }),
      keepalive: true,
    }).catch(() => {});
  }, [pathname]);

  return null;
}
