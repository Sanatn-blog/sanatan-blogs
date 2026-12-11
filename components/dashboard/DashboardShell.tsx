"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { primaryButton } from "./ui";

function Notice({
  title,
  text,
  link,
}: {
  title: string;
  text: string;
  link: { href: string; label: string };
}) {
  return (
    <div className="max-w-xl py-14">
      <h1 className="font-display text-4xl text-gray-900">{title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-gray-600">{text}</p>
      <Link href={link.href} className={`mt-8 ${primaryButton}`}>
        {link.label}
      </Link>
    </div>
  );
}

/** The dashboard menu. Only approved members get to see the pages inside. */
export default function DashboardShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const pathname = usePathname();

  if (loading) return null;

  if (!user) {
    return (
      <Notice
        title="Log in to see your dashboard"
        text="Your articles, saved articles and settings are here once you log in."
        link={{ href: "/login", label: "Log in" }}
      />
    );
  }

  if (user.status === "pending") {
    return (
      <Notice
        title="Your account is being reviewed"
        text="An admin will check your account soon. Once it is approved, you can write and publish articles. Until then, you can read everything on the site."
        link={{ href: "/blogs", label: "Read articles" }}
      />
    );
  }

  if (user.status !== "approved") {
    return (
      <Notice
        title="Your account is not active"
        text={`Your account has been ${user.status}. If you think this is a mistake, write to us.`}
        link={{ href: "/contact", label: "Contact us" }}
      />
    );
  }

  const pages = [
    ["Overview", "/dashboard"],
    ["Articles", "/dashboard/blogs"],
    ["Saved", "/dashboard/bookmarks"],
    ["Followers", "/dashboard/profile/followers"],
    ["Notifications", "/dashboard/notifications"],
    ["Settings", "/dashboard/settings"],
    ["Public profile", `/authors/${user._id}`],
    ...(user.role === "admin" || user.role === "super_admin"
      ? [["Admin", "/admin"]]
      : []),
  ];

  return (
    <>
      <nav aria-label="Dashboard" className="border-b border-gray-200 pb-2">
        <ul className="flex flex-wrap gap-x-6">
          {pages.map(([name, href]) => {
            const active = href === pathname;
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex min-h-11 items-center underline-offset-8 focus-visible:outline-2 focus-visible:outline-orange-600 ${
                    active
                      ? "font-semibold text-gray-900 underline decoration-orange-600 decoration-2"
                      : "text-gray-700 hover:text-orange-700"
                  }`}
                >
                  {name}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="pt-8 sm:pt-10">{children}</div>
    </>
  );
}
