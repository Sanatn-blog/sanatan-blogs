import type { Metadata } from "next";
import DashboardShell from "@/components/dashboard/DashboardShell";
import { tiro } from "@/lib/fonts";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-4 sm:px-6 sm:pt-6 lg:px-8">
        <DashboardShell>{children}</DashboardShell>
      </div>
    </div>
  );
}
