"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CircleCheck,
  FileText,
  Mail,
  UserRound,
} from "lucide-react";
import DailyChart from "@/components/admin/DailyChart";
import { StatusBadge, card, count } from "@/components/admin/ui";
import {
  Filters,
  LoadFailed,
  PageTitle,
  Skeleton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { useLoad } from "@/hooks/useLoad";
import { ADMIN_PATH } from "@/lib/adminSession";
import { dateTimeFormat } from "@/lib/dates";

type Added = "members" | "articles" | "comments" | "subscribers";

interface Overview {
  totals: Record<Added | "views", number>;
  waiting: { members: number; messages: number };
  /** The last 30 days, today last. `added` has one number for each. */
  days: string[];
  added: Record<Added, number[]>;
  articleStatuses: Record<(typeof articleStatuses)[number], number>;
  topArticles: { id: string; title: string; views: number }[];
  recentActivity: {
    id: string;
    type: keyof typeof activity;
    user: string;
    title?: string;
    timestamp: string;
    status: string;
  }[];
}

const articleStatuses = ["published", "draft", "archived", "banned"] as const;

const searchFor = (page: string, text = "") =>
  `${ADMIN_PATH}/${page}?${new URLSearchParams({ search: text.slice(0, 100) })}`;

const activity = {
  article: {
    icon: FileText,
    text: "wrote",
    href: (_id: string, title?: string) => searchFor("content", title),
  },
  member: {
    icon: UserRound,
    text: "joined",
    href: (id: string) => `${ADMIN_PATH}/users/${id}`,
  },
  message: {
    icon: Mail,
    text: "sent",
    href: (_id: string, title?: string) => searchFor("contacts", title),
  },
};

const rowLink =
  "transition-colors hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600";

const number = (n: number) => n.toLocaleString("en-IN");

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
      {latest && (
        <div
          aria-busy={loading}
          className={`mt-6 space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <Waiting waiting={latest.waiting} />
          <Totals data={latest} />
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem]">
            <Growth data={latest} />
            <ArticleStatuses data={latest} />
            <Activity items={latest.recentActivity} />
            <MostRead articles={latest.topArticles} />
          </div>
        </div>
      )}
    </>
  );
}

function Panel({
  title,
  aside,
  className = "",
  children,
}: {
  title: string;
  /** Shown at the end of the title row. */
  aside?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      aria-label={title}
      className={`min-w-0 overflow-hidden ${card} ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 pb-3 pt-5">
        <h2 className="text-lg font-semibold">{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Waiting({ waiting }: { waiting: Overview["waiting"] }) {
  const tasks = [
    {
      total: waiting.members,
      icon: UserRound,
      text: `${count(waiting.members, "member")} waiting for approval`,
      action: "Review",
      href: `${ADMIN_PATH}/users?status=pending`,
    },
    {
      total: waiting.messages,
      icon: Mail,
      text: count(waiting.messages, "unread message"),
      action: "Read",
      href: `${ADMIN_PATH}/contacts?status=new`,
    },
  ].filter((task) => task.total > 0);

  if (tasks.length === 0) {
    return (
      <p className="flex items-center gap-2.5 text-gray-700">
        <CircleCheck className="h-5 w-5 shrink-0 text-green-700" aria-hidden />
        All caught up. No members or messages are waiting for you.
      </p>
    );
  }
  return (
    <ul
      aria-label="Waiting for you"
      className="divide-y divide-amber-200 overflow-hidden rounded-xl border border-amber-300 bg-amber-50"
    >
      {tasks.map(({ icon: Icon, text, action, href }) => (
        <li key={href}>
          <Link
            href={href}
            className="flex min-h-14 items-center gap-3 px-5 py-2 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
          >
            <Icon className="h-5 w-5 shrink-0 text-amber-800" aria-hidden />
            <span className="min-w-0 flex-1 font-medium">{text}</span>
            <span className="flex shrink-0 items-center gap-1.5 font-semibold text-orange-800">
              {action}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Totals({ data: { totals, added } }: { data: Overview }) {
  const thisWeek = (name: Added) =>
    added[name].slice(-7).reduce((sum, n) => sum + n, 0);

  const tiles = [
    ["Members", totals.members, thisWeek("members")],
    ["Articles", totals.articles, thisWeek("articles")],
    ["Comments", totals.comments, thisWeek("comments")],
    ["Subscribers", totals.subscribers, thisWeek("subscribers")],
    // Views are only counted in total, not by day.
    ["Article views", totals.views, undefined],
  ] as const;

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
      {tiles.map(([name, total, week]) => (
        <div
          key={name}
          className={`px-5 py-4 last:col-span-2 sm:last:col-span-1 ${card}`}
        >
          <dt className="text-sm text-gray-600">{name}</dt>
          <dd className="mt-1 text-3xl font-semibold tracking-tight">
            {number(total)}
          </dd>
          <dd
            className={`mt-1 text-sm ${week ? "font-medium text-green-800" : "text-gray-600"}`}
          >
            {week === undefined
              ? "All time"
              : week
                ? `+${number(week)} in 7 days`
                : "0 in 7 days"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

const growthOptions = [
  ["members", "Members"],
  ["articles", "Articles"],
  ["comments", "Comments"],
  ["subscribers", "Subscribers"],
] as const;

function Growth({ data: { days, added } }: { data: Overview }) {
  const [shown, setShown] = useState<Added>("members");
  const name = (n: number) => count(n, `new ${shown.slice(0, -1)}`);
  const total = added[shown].reduce((sum, n) => sum + n, 0);

  return (
    <Panel
      title="Last 30 days"
      aside={
        <Filters
          label="Show new"
          options={growthOptions}
          value={shown}
          onChange={setShown}
        />
      }
    >
      <div className="px-5 pb-5">
        <p className="mb-7 text-gray-700">
          {total ? `${name(total)} in all` : `No new ${shown}`}
        </p>
        <DailyChart days={days} values={added[shown]} name={name} />
      </div>
    </Panel>
  );
}

function ArticleStatuses({ data: { articleStatuses: counts } }: { data: Overview }) {
  return (
    <Panel title="Articles by status">
      <ul className="divide-y divide-gray-200 border-t border-gray-200">
        {articleStatuses.map((status) => (
          <li key={status}>
            <Link
              href={`${ADMIN_PATH}/content?status=${status}`}
              className={`flex min-h-14 items-center justify-between px-5 ${rowLink}`}
            >
              <StatusBadge status={status} />
              <span className="font-semibold tabular-nums">
                {number(counts[status])}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

function Activity({ items }: { items: Overview["recentActivity"] }) {
  return (
    <Panel title="Latest activity">
      {items.length === 0 ? (
        <p className="px-5 pb-5 text-gray-600">
          New articles, members and messages will show here.
        </p>
      ) : (
        <ul className="divide-y divide-gray-200 border-t border-gray-200">
          {items.map((item) => {
            const { icon: Icon, text, href } = activity[item.type];
            return (
              <li key={`${item.type}-${item.id}`}>
                <Link
                  href={href(item.id, item.title)}
                  className={`flex items-start gap-4 px-5 py-3.5 ${rowLink}`}
                >
                  <Icon
                    className="mt-0.5 h-5 w-5 shrink-0 text-gray-500"
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1">
                    <span className="line-clamp-2 [overflow-wrap:anywhere]">
                      <span className="font-semibold">{item.user}</span> {text}
                      {item.title
                        ? ` “${item.title}”`
                        : item.type === "article" && " an untitled article"}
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
    </Panel>
  );
}

function MostRead({ articles }: { articles: Overview["topArticles"] }) {
  return (
    <Panel
      title="Most read articles"
      aside={
        articles.length > 0 && (
          <Link
            href={`${ADMIN_PATH}/content?status=published`}
            className={`text-sm ${textLink}`}
          >
            All articles
          </Link>
        )
      }
      className="self-start"
    >
      {articles.length === 0 ? (
        <p className="px-5 pb-5 text-gray-600">
          Published articles will show here once people read them.
        </p>
      ) : (
        <ol className="divide-y divide-gray-200 border-t border-gray-200">
          {articles.map(({ id, title, views }) => (
            <li key={id}>
              <Link
                href={searchFor("content", title)}
                className={`block px-5 py-3.5 ${rowLink}`}
              >
                <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">
                  {title}
                </span>
                <span className="mt-0.5 block text-sm text-gray-600">
                  {count(views, "view")}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}
