import type { Metadata } from "next";
import AdminShell from "@/components/admin/AdminShell";
import { AdminProvider } from "@/hooks/useAdmin";
import { tiro } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${tiro.variable} min-h-screen bg-[#fdfaf6] text-gray-900`}>
      <AdminProvider>
        <AdminShell>{children}</AdminShell>
      </AdminProvider>
    </div>
  );
}
