"use client";

import { AuthProvider } from "@/hooks/useAuth";
import { ThemeProvider } from "@/hooks/useTheme";
import { Toaster } from "react-hot-toast";
import ClientLayoutContent from "./ClientLayoutContent";
import VisitCounter from "./VisitCounter";

interface ClientLayoutProps {
  children: React.ReactNode;
}

export default function ClientLayout({ children }: ClientLayoutProps) {
  return (
    <AuthProvider>
      <ThemeProvider>
        <VisitCounter />
        <ClientLayoutContent>{children}</ClientLayoutContent>
        <Toaster
          position="top-right"
          // Below the navbar, so alerts never cover its buttons.
          containerStyle={{ top: 80 }}
          toastOptions={{
            duration: 4000,
            style: {
              background: "#ffffff",
              color: "#111827",
              border: "1px solid #e5e7eb",
              borderRadius: "12px",
              padding: "10px 12px 10px 16px",
              fontSize: "15px",
              lineHeight: "1.45",
              boxShadow: "0 8px 24px -6px rgba(17, 24, 39, 0.16)",
              maxWidth: "min(380px, calc(100vw - 32px))",
            },
            success: {
              iconTheme: { primary: "#15803d", secondary: "#ffffff" },
            },
            error: {
              duration: 6000,
              iconTheme: { primary: "#b91c1c", secondary: "#ffffff" },
            },
          }}
        />
      </ThemeProvider>
    </AuthProvider>
  );
}
