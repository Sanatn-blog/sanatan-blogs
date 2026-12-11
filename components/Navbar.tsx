"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, BookOpen, ChevronDown, Menu, X } from "lucide-react";
import Avatar from "@/components/articles/Avatar";
import NotificationText from "@/components/dashboard/NotificationText";
import { useNotifications } from "@/hooks/useNotifications";

interface NavbarProps {
  user: {
    _id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
  } | null;
  /** Until it is known whether someone is logged in. */
  authPending?: boolean;
  onLogout: () => void;
}

type Panel = "menu" | "account" | "notifications";

const pages = [
  ["Home", "/"],
  ["Articles", "/blogs"],
  ["Authors", "/authors"],
  ["About", "/about"],
  ["Contact", "/contact"],
];

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600";
const iconButton = `relative flex h-11 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 aria-expanded:bg-gray-100 ${focus}`;
const primary = `items-center justify-center rounded-lg bg-orange-700 px-4 font-semibold text-white transition-colors hover:bg-orange-800 ${focus}`;
const panelBox =
  "absolute right-4 top-full mt-1 max-h-[calc(100dvh-5rem)] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto rounded-xl border border-gray-200 bg-white shadow-lg sm:right-6 lg:right-8";
const row =
  "flex min-h-11 w-full items-center px-4 text-left text-gray-800 hover:bg-gray-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600";

export default function Navbar({
  user,
  authPending = false,
  onLogout,
}: NavbarProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<Panel | null>(null);
  const { items, unread, failed, reload, markRead } = useNotifications(
    user?._id,
  );

  useEffect(() => setOpen(null), [pathname]);

  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node)) setOpen(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      headerRef.current
        ?.querySelector<HTMLElement>(`[aria-controls="nav-${open}"]`)
        ?.focus();
      setOpen(null);
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  const toggle = (panel: Panel) => ({
    type: "button" as const,
    "aria-expanded": open === panel,
    "aria-controls": `nav-${panel}`,
    onClick: () => setOpen(open === panel ? null : panel),
  });

  const current = (href: string) => {
    if (pathname === href) return "page";
    return href !== "/" && pathname.startsWith(`${href}/`) ? "true" : undefined;
  };

  const isAdmin = user?.role === "admin" || user?.role === "super_admin";
  const accountLinks = user && [
    ["Dashboard", "/dashboard"],
    ["Your articles", "/dashboard/blogs"],
    ["Saved articles", "/dashboard/bookmarks"],
    ["Public profile", `/authors/${user._id}`],
    ["Settings", "/dashboard/settings"],
  ];
  const adminLinks = [
    ["Admin", "/sanatan-super-admin"],
    ["Manage users", "/sanatan-super-admin/users"],
    ...(user?.role === "super_admin"
      ? [["Site settings", "/sanatan-super-admin/settings"]]
      : []),
  ];

  return (
    <header
      ref={headerRef}
      // Links close the open panel, also when they lead to this same page.
      onClick={(event) => {
        if ((event.target as Element).closest("a")) setOpen(null);
      }}
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(null);
      }}
      className="sticky top-0 z-50 border-b border-gray-200 bg-white"
    >
      <div className="relative mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className={`flex shrink-0 items-center gap-2.5 rounded-lg ${focus}`}
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-orange-600">
            <BookOpen className="h-5 w-5 text-white" aria-hidden />
          </span>
          <span className="text-lg font-bold text-gray-900 sm:text-xl">
            सनातन Blogs
          </span>
        </Link>

        <nav aria-label="Main" className="hidden flex-1 lg:block lg:pl-6">
          <ul className="flex gap-7">
            {pages.map(([name, href]) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={current(href)}
                  className={`inline-flex min-h-11 items-center rounded underline-offset-8 ${focus} ${
                    current(href)
                      ? "font-semibold text-gray-900 underline decoration-orange-600 decoration-2"
                      : "text-gray-700 hover:text-orange-700"
                  }`}
                >
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <Link
            href="/donate"
            aria-current={current("/donate")}
            className={`mr-2 hidden min-h-11 items-center rounded text-gray-700 hover:text-orange-700 sm:inline-flex ${focus}`}
          >
            Donate
          </Link>

          {user ? (
            <>
              <Link
                href="/write-blog"
                className={`mr-1 hidden min-h-10 sm:inline-flex ${primary}`}
              >
                Write
              </Link>

              <button
                {...toggle("notifications")}
                aria-label={
                  unread ? `Notifications, ${unread} unread` : "Notifications"
                }
                className={`w-11 ${iconButton}`}
              >
                <Bell className="h-5 w-5" aria-hidden />
                {unread > 0 && (
                  <span
                    aria-hidden
                    className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-700 px-1 text-[0.6875rem] font-semibold leading-none text-white"
                  >
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>
              {open === "notifications" && (
                <section
                  id="nav-notifications"
                  aria-label="Notifications"
                  className={panelBox}
                >
                  <div className="flex min-h-12 items-center justify-between gap-4 border-b border-gray-200 px-4">
                    <h2 className="font-semibold text-gray-900">
                      Notifications
                    </h2>
                    {unread > 0 && (
                      <button
                        type="button"
                        onClick={() => markRead()}
                        className={`min-h-11 rounded text-sm font-medium text-orange-700 underline-offset-4 hover:underline ${focus}`}
                      >
                        Mark all as read
                      </button>
                    )}
                  </div>
                  {items?.length ? (
                    <ul className="divide-y divide-gray-200 px-4 text-sm">
                      {items.map((item) => (
                        <li key={item._id} className="py-3">
                          <NotificationText
                            notification={item}
                            onOpen={() => !item.read && markRead(item._id)}
                          />
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="px-4 py-6 text-sm text-gray-600">
                      {items ? (
                        "Likes, comments and new followers will show here."
                      ) : failed ? (
                        <>
                          Could not load your notifications.{" "}
                          <button
                            type="button"
                            onClick={reload}
                            className="font-semibold text-orange-700 underline-offset-4 hover:underline"
                          >
                            Try again
                          </button>
                        </>
                      ) : (
                        "Loading..."
                      )}
                    </p>
                  )}
                  <Link
                    href="/dashboard/notifications"
                    className={`border-t border-gray-200 text-sm font-semibold ${row}`}
                  >
                    See all notifications
                  </Link>
                </section>
              )}

              <button
                {...toggle("account")}
                aria-label={`Account menu, ${user.name}`}
                className={`gap-1 px-1.5 ${iconButton}`}
              >
                <Avatar name={user.name} src={user.avatar} size={34} />
                <ChevronDown
                  className={`hidden h-4 w-4 text-gray-500 sm:block ${open === "account" ? "rotate-180" : ""}`}
                  aria-hidden
                />
              </button>
              {open === "account" && (
                <nav
                  id="nav-account"
                  aria-label="Account"
                  className={`${panelBox} sm:w-64`}
                >
                  <div className="border-b border-gray-200 px-4 py-3">
                    <p className="truncate font-semibold text-gray-900">
                      {user.name}
                    </p>
                    <p className="truncate text-sm text-gray-600">
                      {user.email}
                    </p>
                  </div>
                  {[accountLinks!, ...(isAdmin ? [adminLinks] : [])].map(
                    (links, index) => (
                      <ul
                        key={index}
                        className="border-b border-gray-200 py-1.5"
                      >
                        {links.map(([name, href]) => (
                          <li key={href}>
                            <Link
                              href={href}
                              aria-current={
                                pathname === href ? "page" : undefined
                              }
                              className={`aria-[current=page]:font-semibold ${row}`}
                            >
                              {name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ),
                  )}
                  <div className="py-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOpen(null);
                        onLogout();
                      }}
                      className={row}
                    >
                      Log out
                    </button>
                  </div>
                </nav>
              )}
            </>
          ) : (
            <div
              className={`flex items-center gap-2 ${authPending ? "invisible" : ""}`}
            >
              <Link
                href="/login"
                className={`inline-flex min-h-11 items-center rounded px-2 font-medium text-gray-800 hover:text-orange-700 ${focus}`}
              >
                Log in
              </Link>
              <Link
                href="/register"
                className={`hidden min-h-10 sm:inline-flex ${primary}`}
              >
                Sign up
              </Link>
            </div>
          )}

          <button
            {...toggle("menu")}
            aria-label="Menu"
            className={`w-11 lg:hidden ${iconButton}`}
          >
            {open === "menu" ? (
              <X className="h-6 w-6" aria-hidden />
            ) : (
              <Menu className="h-6 w-6" aria-hidden />
            )}
          </button>
          {open === "menu" && (
            <nav
              id="nav-menu"
              aria-label="Main"
              className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto border-y border-gray-200 bg-white pb-4 pt-2 shadow-lg lg:hidden"
            >
              <ul>
                {[...pages, ["Donate", "/donate"]].map(([name, href]) => (
                  <li key={href}>
                    <Link
                      href={href}
                      aria-current={current(href)}
                      className={`min-h-12 text-lg sm:px-6 ${row} ${
                        current(href) ? "font-semibold text-orange-700" : ""
                      }`}
                    >
                      {name}
                    </Link>
                  </li>
                ))}
              </ul>
              {!authPending && (
                <div className="px-4 pt-3 sm:px-6">
                  <Link
                    href={user ? "/write-blog" : "/register"}
                    className={`flex min-h-12 ${primary}`}
                  >
                    {user ? "Write an article" : "Create an account"}
                  </Link>
                </div>
              )}
            </nav>
          )}
        </div>
      </div>
    </header>
  );
}
