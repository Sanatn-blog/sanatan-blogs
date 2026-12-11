"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { ADMIN_SESSION_ENDED, ADMIN_TOKEN } from "@/lib/adminSession";

interface Admin {
  _id: string;
  name: string;
  email?: string;
  role: string;
  avatar?: string;
}

interface AdminSession {
  user: Admin | null;
  loading: boolean;
  /** While loading: there is a session to check, so the panel likely opens. */
  resuming: boolean;
  /** The session could not be checked, so it is unknown if one is open. */
  failed: boolean;
  /** Resolves to an error message, or to nothing when it worked. */
  login: (
    emailOrUsername: string,
    password: string,
  ) => Promise<string | undefined>;
  logout: () => void;
}

const AdminContext = createContext<AdminSession | undefined>(undefined);

/** The admin session. It knows nothing of the normal login in useAuth. */
export function AdminProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Admin | null>(null);
  const [loading, setLoading] = useState(true);
  const [resuming, setResuming] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const check = async () => {
      const token = localStorage.getItem(ADMIN_TOKEN);
      if (!token) return;
      setResuming(true);
      const response = await fetch("/api/admin/me", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      if (response.ok) setUser((await response.json()).user);
      else if (response.status === 401 || response.status === 403)
        localStorage.removeItem(ADMIN_TOKEN);
      else setFailed(true);
    };
    check()
      .catch(() => setFailed(true))
      .finally(() => setLoading(false));
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(ADMIN_TOKEN);
    setUser(null);
  }, []);

  useEffect(() => {
    window.addEventListener(ADMIN_SESSION_ENDED, logout);
    return () => window.removeEventListener(ADMIN_SESSION_ENDED, logout);
  }, [logout]);

  const login = async (emailOrUsername: string, password: string) => {
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ emailOrUsername, password }),
      });
      const data = await response.json();
      if (response.status === 429)
        return "Too many attempts. Wait 15 minutes and try again.";
      if (!response.ok) return data.error || "Login failed. Please try again.";
      localStorage.setItem(ADMIN_TOKEN, data.token);
      setUser(data.user);
    } catch {
      return "Could not connect. Check your connection and try again.";
    }
  };

  return (
    <AdminContext.Provider
      value={{ user, loading, resuming, failed, login, logout }}
    >
      {children}
    </AdminContext.Provider>
  );
}

export function useAdmin() {
  const context = useContext(AdminContext);
  if (!context) throw new Error("useAdmin must be used within AdminProvider");
  return context;
}
