"use client";

import Link from "next/link";
import { ArrowRight, FileText, Mail, UserRound } from "lucide-react";
import { StatusBadge, card, count } from "@/components/admin/ui";
import {
  LoadFailed,
  PageTitle,
  Skeleton,
  secondaryButton,
} from "@/components/dashboard/ui";
import { useLoad } from "@/hooks/useLoad";
import { dateTimeFormat } from "@/lib/dates";

interface Overview {
  stats: {
    totalUsers: number;
    totalBlogs: number;
    totalViews: number;
    totalComments: number;
    totalSubscriptions: number;
    newUsersToday: number;
    blogsToday: number;
    commentsToday: number;
    newContacts: number;
    newSubscriptionsToday: number;
  };
  userStatusStats: { pending: number };
  blogStatusStats: Record<(typeof articleStatuses)[number], number>;
  recentActivity: {
    id: string;
    type: "article" | "member" | "message";
    user: string;
    title?: string;
    timestamp: string;
    status: string;
  }[];
}

const articleStatuses = ["published", "draft", "archived", "banned"] as const;

const activity = {
  article: { icon: FileText, text: "wrote", href: () => "/sanatan-super-admin/content" },
  member: {
    icon: UserRound,
    text: "joined",
    href: (id: string) => `/sanatan-super-admin/users/${id}`,
  },
  message: { icon: Mail, text: "sent", href: () => "/sanatan-super-admin/contacts" },
};

const rowLink =
  "hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600";

export default function AdminOverviewPage() {
  const { latest, error, loading, reload } = useLoad<Overview>(
    "/api/admin/dashboard",
  );

  return (
    <>
      <PageTitle title="Overview">
        <button
          type="button"
          disabled={loading}
          onClick={reload}
          className={`bg-white ${secondaryButton}`}
        >
          {loading ? "Loading..." : "Refresh"}
        </button>
      </PageTitle>
      {error && <LoadFailed message={error} retry={reload} />}
      {loading && !latest && <Skeleton rows={6} />}
      {latest && <Content data={latest} />}
    </>
  );
}

function Content({ data }: { data: Overview }) {
  const { stats, userStatusStats, blogStatusStats, recentActivity } = data;

  const tasks = [
    {
      total: userStatusStats.pending,
      text: `${count(userStatusStats.pending, "member")} waiting for approval`,
      href: "/sanatan-super-admin/users?status=pending",
    },
    {
      total: stats.newContacts,
      text: `${count(stats.newContacts, "new message")} to read`,
      href: "/sanatan-super-admin/contacts?status=new",
    },
  ].filter((task) => task.total > 0);

  const numbers = [
    ["Articles", stats.totalBlogs, stats.blogsToday],
    ["Views", stats.totalViews, 0],
    ["Comments", stats.totalComments, stats.commentsToday],
    ["Members", stats.totalUsers, stats.newUsersToday],
    ["Subscribers", stats.totalSubscriptions, stats.newSubscriptionsToday],
  ] as const;

  return (
    <>
      <section aria-label="To do" className="mt-8">
        {tasks.length === 0 ? (
          <p className="text-gray-600">
            No members or messages are waiting for you.
          </p>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2">
            {tasks.map(({ text, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex min-h-16 items-center justify-between gap-4 rounded-xl bg-[#4a1206] px-5 font-semibold text-white transition-colors hover:bg-[#5f1a0b] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600"
                >
                  {text}
                  <ArrowRight
                    className="h-5 w-5 shrink-0 text-amber-300"
                    aria-hidden
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <dl
        className={`mt-8 grid grid-cols-2 gap-x-6 gap-y-8 p-6 sm:grid-cols-3 xl:grid-cols-5 ${card}`}
      >
        {numbers.map(([name, total, today]) => (
          <div key={name} className="flex flex-col">
            <dt className="order-2 mt-1 text-gray-600">{name}</dt>
            <dd className="font-display text-4xl tabular-nums">
              {total.toLocaleString("en-IN")}
            </dd>
            {today > 0 && (
              <dd className="order-3 mt-1 text-sm font-medium text-green-800">
                {today.toLocaleString("en-IN")} new today
              </dd>
            )}
          </div>
        ))}
      </dl>

      <div className="mt-12 grid gap-x-10 gap-y-12 xl:grid-cols-[minmax(0,1fr)_18rem]">
        <section aria-labelledby="activity">
          <h2 id="activity" className="font-display text-2xl">
            Latest activity
          </h2>
          {recentActivity.length === 0 ? (
            <p className="mt-4 text-gray-600">
              New articles, members and messages will show here.
            </p>
          ) : (
            <ul
              className={`mt-4 divide-y divide-gray-200 overflow-hidden ${card}`}
            >
              {recentActivity.map((item) => {
                const { icon: Icon, text, href } = activity[item.type];
                return (
                  <li key={`${item.type}-${item.id}`}>
                    <Link
                      href={href(item.id)}
                      className={`flex items-start gap-4 px-5 py-4 ${rowLink}`}
                    >
                      <Icon
                        className="mt-0.5 h-5 w-5 shrink-0 text-orange-700"
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block break-words">
                          <span className="font-semibold">{item.user}</span>{" "}
                          {text}
                          {item.title && ` “${item.title}”`}
                        </span>
                        <span className="mt-0.5 block text-sm text-gray-600">
                          {dateTimeFormat.format(new Date(item.timestamp))}
                        </span>
                      </span>
                      <StatusBadge status={item.status} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="article-status">
          <h2 id="article-status" className="font-display text-2xl">
            Articles by status
          </h2>
          <ul
            className={`mt-4 divide-y divide-gray-200 overflow-hidden ${card}`}
          >
            {articleStatuses.map((status) => (
              <li key={status}>
                <Link
                  href={`/sanatan-super-admin/content?status=${status}`}
                  className={`flex min-h-14 items-center justify-between px-5 ${rowLink}`}
                >
                  <StatusBadge status={status} />
                  <span className="font-semibold tabular-nums">
                    {blogStatusStats[status].toLocaleString("en-IN")}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
