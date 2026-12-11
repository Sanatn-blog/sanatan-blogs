"use client";

import { useState } from "react";
import Link from "next/link";
import { Loading } from "@/components/Bones";
import DailyChart from "@/components/admin/DailyChart";
import { AnalyticsSkeleton } from "@/components/admin/skeletons";
import { Panel, card, count } from "@/components/admin/ui";
import {
  Filters,
  LoadFailed,
  PageTitle,
  textLink,
} from "@/components/dashboard/ui";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { ADMIN_PATH } from "@/lib/adminSession";
import { dateFormat } from "@/lib/dates";

interface Share {
  _id: string | null;
  count: number;
}

interface Analytics {
  /** Today last. `visitors` and `views` have one number for each. */
  days: string[];
  visitors: number[];
  views: number[];
  /** The same number of days before these, or null if not counted yet. */
  before: { visitors: number; views: number } | null;
  online: number;
  /** The first day that was counted. */
  since: string | null;
  articleViews: number;
  pages: {
    path: string;
    title?: string;
    articleId?: string;
    count: number;
  }[];
  sources: Share[];
  devices: Share[];
  countries: Share[];
}

const ranges = [
  ["7", "7 days"],
  ["", "30 days"],
  ["90", "90 days"],
] as const;

const pageNames: Record<string, string> = {
  "/": "Home page",
  "/about": "About",
  "/authors": "Authors",
  "/blogs": "All articles",
  "/contact": "Contact",
  "/donate": "Donate",
  "/login": "Log in",
  "/register": "Sign up",
  "/privacy": "Privacy",
  "/terms": "Terms",
  "/write-blog": "Write an article",
  "/dashboard": "Member dashboard",
};

const countryNames = new Intl.DisplayNames("en", { type: "region" });

const number = (n: number) => n.toLocaleString("en-IN");
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

export default function AdminAnalyticsPage() {
  const { get, change } = useListParams();
  const range = ranges.find(([value]) => value === get("days"))?.[0] ?? "";
  const { latest, error, loading, reload } = useLoad<Analytics>(
    `/api/admin/analytics?days=${range || 30}`,
  );

  return (
    <>
      <PageTitle title="Analytics">
        <Filters
          label="Period"
          options={ranges}
          value={range}
          onChange={(days) => change({ days })}
        />
      </PageTitle>
      {error && <LoadFailed message={error} retry={reload} />}
      {loading && !latest && (
        <Loading>
          <AnalyticsSkeleton />
        </Loading>
      )}
      {latest && (
        <div
          aria-busy={loading}
          className={`mt-6 space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}
        >
          <Totals data={latest} />
          <Traffic data={latest} />
          <div className="grid items-start gap-6 xl:grid-cols-2">
            <Pages pages={latest.pages} />
            <Shares
              title="Where visitors come from"
              text="Direct means a typed address, a bookmark, or an app that does not say."
              shares={latest.sources}
              total={sum(latest.visitors)}
            />
            <Shares
              title="Countries"
              shares={latest.countries}
              total={sum(latest.visitors)}
              name={(code) => countryNames.of(code) ?? code}
            />
            <Shares
              title="Devices"
              shares={latest.devices}
              total={sum(latest.visitors)}
            />
          </div>
          <p className="max-w-prose text-sm text-gray-600">
            {latest.since
              ? `Counted since ${dateFormat.format(new Date(latest.since))}. `
              : ""}
            Someone who comes back on another day counts as a visitor again.
            Search engines, and browsers logged in to this panel, are not
            counted.
          </p>
        </div>
      )}
    </>
  );
}

function Totals({ data }: { data: Analytics }) {
  const visitors = sum(data.visitors);
  const views = sum(data.views);

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
      <Tile name="Reach (visitors)" value={number(visitors)}>
        <Change now={visitors} before={data.before?.visitors} />
      </Tile>
      <Tile name="Page views" value={number(views)}>
        <Change now={views} before={data.before?.views} />
      </Tile>
      <Tile
        name="Pages per visitor"
        value={
          visitors
            ? (views / visitors).toLocaleString("en-IN", {
                maximumFractionDigits: 1,
              })
            : "0"
        }
      >
        On average
      </Tile>
      <Tile name="On the site now" value={number(data.online)}>
        Last 5 minutes
      </Tile>
      <Tile name="Article views" value={number(data.articleViews)}>
        All time
      </Tile>
    </dl>
  );
}

function Tile({
  name,
  value,
  children,
}: {
  name: string;
  value: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`px-5 py-4 last:col-span-2 sm:last:col-span-1 ${card}`}>
      <dt className="text-sm text-gray-600">{name}</dt>
      <dd className="mt-1 text-3xl font-semibold tracking-tight">{value}</dd>
      <dd className="mt-1 text-sm text-gray-600">{children}</dd>
    </div>
  );
}

/** How a number compares with the period before. */
function Change({ now, before }: { now: number; before?: number }) {
  if (!before) return "In this period";
  const percent = Math.round(((now - before) / before) * 100);
  if (percent === 0) return "Same as before";
  return (
    <span
      className={`font-medium ${percent > 0 ? "text-green-800" : "text-red-700"}`}
    >
      {percent > 0 ? "+" : "−"}
      {number(Math.abs(percent))}% vs before
    </span>
  );
}

const measures = [
  ["visitors", "Visitors"],
  ["views", "Page views"],
] as const;

function Traffic({ data }: { data: Analytics }) {
  const [shown, setShown] = useState<"visitors" | "views">("visitors");
  const name = (n: number) =>
    count(n, shown === "visitors" ? "visitor" : "page view");

  return (
    <Panel
      title="Traffic per day"
      aside={
        <Filters
          label="Show"
          options={measures}
          value={shown}
          onChange={setShown}
        />
      }
    >
      <div className="px-5 pb-5 pt-6">
        {sum(data.views) === 0 && (
          <p className="mb-7 text-gray-700">
            No visits counted yet. They show here as people open the site.
          </p>
        )}
        <DailyChart
          label={shown === "visitors" ? "Visitors per day" : "Page views per day"}
          days={data.days}
          values={data[shown]}
          name={name}
        />
      </div>
    </Panel>
  );
}

const nothing = (
  <p className="px-5 pb-5 text-gray-600">Nothing to show for this period.</p>
);

function Pages({ pages }: { pages: Analytics["pages"] }) {
  return (
    <Panel title="Most opened pages">
      {pages.length === 0 ? (
        nothing
      ) : (
        <ol className="divide-y divide-gray-200 border-t border-gray-200">
          {pages.map(({ path, title, articleId, count: views }) => (
            <li
              key={path}
              className="flex items-baseline justify-between gap-4 px-5 py-3"
            >
              <span className="min-w-0 [overflow-wrap:anywhere]">
                {articleId ? (
                  <Link
                    href={`${ADMIN_PATH}/content/${articleId}`}
                    className={textLink}
                  >
                    {title}
                  </Link>
                ) : (
                  (pageNames[path] ?? path)
                )}
              </span>
              <span className="shrink-0 text-sm tabular-nums text-gray-600">
                {count(views, "view")}
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

/** Parts of all visitors, each with a bar for its size. */
function Shares({
  title,
  text,
  shares,
  total,
  name = (id) => id,
}: {
  title: string;
  text?: string;
  shares: Share[];
  total: number;
  name?: (id: string) => string;
}) {
  return (
    <Panel title={title}>
      {text && <p className="px-5 pb-4 text-sm text-gray-600">{text}</p>}
      {shares.length === 0 ? (
        nothing
      ) : (
        <ul className="space-y-4 px-5 pb-6 pt-1">
          {shares.map(({ _id, count: visitors }) => {
            const percent = total ? (visitors / total) * 100 : 0;
            return (
              <li key={_id ?? ""}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="min-w-0 [overflow-wrap:anywhere]">
                    {_id ? name(_id) : "Unknown"}
                  </span>
                  <span className="shrink-0 text-sm tabular-nums text-gray-600">
                    {number(visitors)} (
                    {percent > 0 && percent < 1 ? "<1" : Math.round(percent)}%)
                  </span>
                </div>
                <div
                  aria-hidden
                  className="mt-1.5 h-2 overflow-hidden rounded-full bg-orange-100"
                >
                  <div
                    style={{ width: `${percent}%` }}
                    className="h-full rounded-full bg-orange-700"
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
