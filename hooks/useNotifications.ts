"use client";

import { useCallback, useEffect, useState } from "react";
import type { Notification } from "@/components/dashboard/NotificationText";
import { callApi } from "@/lib/callApi";

const API = "/api/notifications";
const CHANGED = "notifications-changed";
const CHECK_EVERY = 60_000;

/** Tells the navbar that something was read or deleted elsewhere. */
export const notificationsChanged = () =>
  window.dispatchEvent(new Event(CHANGED));

/** The latest notifications, checked again now and then while on screen. */
export function useNotifications(userId: string | undefined) {
  const [state, setState] = useState<{
    userId: string;
    items?: Notification[];
    unread: number;
    failed?: boolean;
  }>();

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const data = await callApi<{
        notifications: Notification[];
        unreadCount: number;
      }>(`${API}?limit=5`);
      setState({
        userId,
        items: data.notifications,
        unread: data.unreadCount,
      });
    } catch (error) {
      console.error("Notifications error:", error);
      // Keep showing what loaded before.
      setState((state) =>
        state?.userId === userId && state.items
          ? state
          : { userId, unread: 0, failed: true },
      );
    }
  }, [userId]);

  useEffect(() => {
    const check = () => {
      if (!document.hidden) load();
    };
    check();
    const timer = setInterval(check, CHECK_EVERY);
    document.addEventListener("visibilitychange", check);
    window.addEventListener(CHANGED, load);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
      window.removeEventListener(CHANGED, load);
    };
  }, [load]);

  const markRead = async (id?: string) => {
    try {
      await callApi(API, "PUT", id ? { notificationIds: [id] } : { markAll: true });
    } catch (error) {
      console.error("Notifications error:", error);
    }
    load();
  };

  const own = state?.userId === userId ? state : undefined;
  return {
    /** Undefined until loaded. */
    items: own?.items,
    unread: own?.unread ?? 0,
    failed: !!own?.failed,
    reload: load,
    /** One notification, or all of them without an id. */
    markRead,
  };
}
