"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  FileText,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  Send,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";
import Avatar from "@/components/articles/Avatar";
import AccountNotice, { Notice } from "@/components/dashboard/AccountNotice";
import { useAuth } from "@/hooks/useAuth";
import { roleNames } from "./ui";

const pages = [
  { name: "Overview", href: "/sanatan-super-admin", icon: LayoutDashboard },
  { name: "Articles", href: "/sanatan-super-admin/content", icon: FileText },
  { name: "Members", href: "/sanatan-super-admin/users", icon: Users },
  { name: "Messages", href: "/sanatan-super-admin/contacts", icon: Mail },
  { name: "Subscribers", href: "/sanatan-super-admin/subscriptions", icon: Send },
  { name: "Admins", href: "/sanatan-super-admin/super-admin", icon: Shield, superOnly: true },
  { name: "Settings", href: "/sanatan-super-admin/settings", icon: Settings },
];

const row =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-amber-300";

/** The admin menu. Only admins get to see the pages inside. */
export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  if (loading) return null;

  if (user?.status !== "approved" || !(user.role in roleNames)) {
    return (
      <div className="px-4 sm:px-10">
        <AccountNotice
          user={user}
          title="Log in to open the admin panel"
          text="Use an admin account to manage articles, members and messages."
        />
      </div>
    );
  }
  if (user.role === "user") {
    return (
      <div className="px-4 sm:px-10">
        <Notice
          title="This page is for admins"
          text="Your account does not have admin access."
          link={{ href: "/dashboard", label: "Go to your dashboard" }}
        />
      </div>
    );
  }

  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <div className="sticky top-0 z-40 bg-[#2a0a03] text-orange-100 lg:flex lg:h-dvh lg:flex-col">
        <div className="flex h-16 shrink-0 items-center justify-between px-4 lg:h-20 lg:px-6">
          <Link
            href="/sanatan-super-admin"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-300"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600">
              <BookOpen className="h-5 w-5 text-white" aria-hidden />
            </span>
            <span className="leading-tight">
              <span className="block font-bold text-white">सनातन Blogs</span>
              <span className="block text-sm">Admin</span>
            </span>
          </Link>
          <button
            type="button"
            aria-expanded={open}
            aria-controls="admin-menu"
            aria-label="Menu"
            onClick={() => setOpen(!open)}
            className="flex h-11 w-11 items-center justify-center rounded-lg hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-300 lg:hidden"
          >
            {open ? (
              <X className="h-6 w-6" aria-hidden />
            ) : (
              <Menu className="h-6 w-6" aria-hidden />
            )}
          </button>
        </div>

        <div
          id="admin-menu"
          className={`${open ? "flex" : "hidden"} absolute inset-x-0 top-16 max-h-[calc(100dvh-4rem)] flex-col overflow-y-auto border-t border-white/15 bg-[#2a0a03] p-3 shadow-xl lg:static lg:flex lg:max-h-none lg:min-h-0 lg:flex-1 lg:border-0 lg:shadow-none`}
        >
          <nav aria-label="Admin">
            <ul className="space-y-1">
              {pages
                .filter((page) => !page.superOnly || user.role === "super_admin")
                .map(({ name, href, icon: Icon }) => {
                  const active =
                    pathname === href ||
                    (href !== "/sanatan-super-admin" && pathname.startsWith(`${href}/`));
                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        aria-current={active ? "page" : undefined}
                        // Also when it leads to this same page.
                        onClick={() => setOpen(false)}
                        className={`${row} ${
                          active
                            ? "bg-white/15 font-semibold text-white"
                            : "hover:bg-white/10 hover:text-white"
                        }`}
                      >
                        <Icon
                          className={`h-5 w-5 shrink-0 ${active ? "text-amber-300" : ""}`}
                          aria-hidden
                        />
                        {name}
                      </Link>
                    </li>
                  );
                })}
            </ul>
          </nav>

          <div className="mt-4 border-t border-white/15 pt-4 lg:mt-auto">
            <Link
              href="/"
              className={`${row} hover:bg-white/10 hover:text-white`}
            >
              <ArrowLeft className="h-5 w-5 shrink-0" aria-hidden />
              Back to the site
            </Link>
            <button
              type="button"
              onClick={logout}
              className={`${row} hover:bg-white/10 hover:text-white`}
            >
              <LogOut className="h-5 w-5 shrink-0" aria-hidden />
              Log out
            </button>
            <div className="mt-3 flex items-center gap-3 px-3 py-2">
              <Avatar name={user.name} src={user.avatar} size={36} />
              <div className="min-w-0 leading-tight">
                <p className="truncate font-medium text-white">{user.name}</p>
                <p className="text-sm">{roleNames[user.role]}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <main className="min-w-0 px-4 pb-20 pt-8 sm:px-6 lg:px-10 lg:pt-10">
        <div className="mx-auto max-w-6xl">
          <Suspense>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}
