"use client";

import { ExternalLink } from "lucide-react";
import { controlClass } from "@/components/auth/Field";
import DailyChart from "@/components/admin/DailyChart";
import {
  DonationTotalsSkeleton,
  TableSkeleton,
} from "@/components/admin/skeletons";
import {
  CountTabs,
  ErrorText,
  Panel,
  Results,
  SearchBox,
  StatusBadge,
  Tile,
  card,
  count,
  statusName,
  td,
  th,
} from "@/components/admin/ui";
import { Loading } from "@/components/Bones";
import Pager from "@/components/dashboard/Pager";
import {
  Filters,
  LoadFailed,
  PageTitle,
  secondaryButton,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { callApi } from "@/lib/callApi";
import { dateFormat, dateTimeFormat } from "@/lib/dates";
import { downloadCsv } from "@/lib/downloadCsv";

interface Summary {
  /** Today last. `raised` and `donations` have one number for each. */
  days: string[];
  raised: number[];
  donations: number[];
  /** The same number of days before these, or null if there were none yet. */
  before: { raised: number } | null;
  largest: number;
  donors: number;
  unfinished: number;
  allTime: { raised: number; donations: number };
  /** The first paid donation. */
  since: string | null;
}

interface Donation {
  _id: string;
  amount: number;
  currency: string;
  status: string;
  name?: string;
  email?: string;
  phone?: string;
  isMonthly?: boolean;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  createdAt: string;
}

interface Donations {
  donations: Donation[];
  pagination: { total: number; pages: number };
  /** By tab, of everything the search matches. */
  stats: { paid: number; pending: number; failed: number };
}

const ranges = [
  ["7", "7 days"],
  ["", "30 days"],
  ["90", "90 days"],
] as const;

const sorts = [
  ["", "Newest first"],
  ["oldest", "Oldest first"],
  ["largest", "Largest first"],
] as const;

const rupeeFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  minimumFractionDigits: 0,
});
const rupees = (amount: number) => rupeeFormat.format(amount);
const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);

const razorpayLink = (paymentId: string) =>
  `https://dashboard.razorpay.com/app/payments/${encodeURIComponent(paymentId)}`;

/** Donors' names, emails and phone numbers are for super admins only. */
export default function AdminDonationsPage() {
  const { user } = useAdmin();

  if (user?.role !== "super_admin") {
    return (
      <>
        <PageTitle title="Donations" />
        <p className="mt-4 text-gray-600">Only super admins can open this.</p>
      </>
    );
  }
  return <Donations />;
}

function Donations() {
  const { get, page, query, change } = useListParams();
  const range = ranges.find(([value]) => value === get("days"))?.[0] ?? "";

  return (
    <>
      <PageTitle title="Donations">
        <Filters
          label="Period"
          options={ranges}
          value={range}
          onChange={(days) => change({ days })}
        />
      </PageTitle>
      <p className="mt-2 text-gray-600">
        Money given through the Donate page, as Razorpay reported it.
      </p>

      <Totals days={range || "30"} />
      <List get={get} page={page} query={query} change={change} />
    </>
  );
}

function Totals({ days }: { days: string }) {
  const { latest, error, loading, reload } = useLoad<Summary>(
    `/api/admin/donations/summary?days=${days}`,
  );

  if (error) return <LoadFailed message={error} retry={reload} />;
  if (!latest) {
    return (
      <Loading>
        <DonationTotalsSkeleton />
      </Loading>
    );
  }

  const raised = sum(latest.raised);
  const donations = sum(latest.donations);

  return (
    <div
      aria-busy={loading}
      className={`mt-6 space-y-6 transition-opacity ${loading ? "opacity-60" : ""}`}
    >
      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-5">
        <Tile name="Raised" value={rupees(raised)}>
          <Change now={raised} before={latest.before?.raised} />
        </Tile>
        <Tile name="Donations" value={donations.toLocaleString("en-IN")}>
          {count(latest.donors, "donor")} with email
        </Tile>
        <Tile
          name="Average donation"
          value={donations ? rupees(Math.round(raised / donations)) : "—"}
        >
          {latest.largest ? `Largest ${rupees(latest.largest)}` : "In this period"}
        </Tile>
        <Tile
          name="Not completed"
          value={latest.unfinished.toLocaleString("en-IN")}
        >
          Checkouts opened, not paid
        </Tile>
        <Tile name="Raised in all" value={rupees(latest.allTime.raised)}>
          {latest.since
            ? `Since ${dateFormat.format(new Date(latest.since))}`
            : "No donations yet"}
        </Tile>
      </dl>

      <Panel title="Raised per day">
        <div className="px-5 pb-5 pt-6">
          {raised === 0 && (
            <p className="mb-7 text-gray-700">
              No donations in this period yet.
            </p>
          )}
          <DailyChart
            label="Rupees raised per day"
            days={latest.days}
            values={latest.raised}
            name={rupees}
          />
        </div>
      </Panel>
      <p className="max-w-prose text-sm text-gray-600">
        Money sent by scanning the UPI QR code on the Donate page goes straight
        to the bank account, so it is not counted here.
      </p>
    </div>
  );
}

/** How the money raised compares with the period before. */
function Change({ now, before }: { now: number; before?: number }) {
  if (!before) return "In this period";
  const percent = Math.round(((now - before) / before) * 100);
  if (percent === 0) return "Same as before";
  return (
    <span
      className={`font-medium ${percent > 0 ? "text-green-800" : "text-red-700"}`}
    >
      {percent > 0 ? "+" : "−"}
      {Math.abs(percent).toLocaleString("en-IN")}% vs before
    </span>
  );
}

function Donor({ donation }: { donation: Donation }) {
  return (
    <>
      <span className="font-medium">{donation.name || "Anonymous"}</span>
      {donation.isMonthly && (
        <span className="ml-2 inline-block rounded-full bg-orange-100 px-2 py-0.5 text-xs font-semibold text-orange-900">
          Monthly
        </span>
      )}
      {donation.email && (
        <span className="block break-all text-sm text-gray-600">
          {donation.email}
        </span>
      )}
      {donation.phone && (
        <span className="block text-sm text-gray-600">{donation.phone}</span>
      )}
    </>
  );
}

function List({
  get,
  page,
  query,
  change,
}: ReturnType<typeof useListParams>) {
  const list = useLoad<Donations>(`/api/admin/donations?${query}`);
  const { run, busy, error } = useAction();

  const data = list.latest;
  const status = get("status");
  const search = get("search");
  const total = data?.pagination.total ?? 0;

  const download = () =>
    run(async () => {
      const params = new URLSearchParams(query);
      params.set("page", "1");
      params.set("limit", String(total));
      const all = await callApi<Donations>(`/api/admin/donations?${params}`);
      downloadCsv(
        "donations",
        [
          "Date",
          "Name",
          "Email",
          "Phone",
          "Amount (INR)",
          "Status",
          "Monthly",
          "Razorpay payment ID",
          "Razorpay order ID",
        ],
        all.donations.map((donation) => [
          dateTimeFormat.format(new Date(donation.createdAt)),
          donation.name || "",
          donation.email || "",
          donation.phone || "",
          donation.amount,
          statusName(donation.status),
          donation.isMonthly ? "Yes" : "No",
          donation.razorpayPaymentId || "",
          donation.razorpayOrderId || "",
        ]),
      );
    }, `Downloaded ${count(total, "donation")}`);

  return (
    <section aria-labelledby="all-donations" className="mt-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="all-donations" className="text-xl font-semibold">
          All donations
        </h2>
        <button
          type="button"
          disabled={busy || total === 0}
          onClick={download}
          className={`bg-white ${secondaryButton}`}
        >
          Download CSV
        </button>
      </div>

      <div className="mt-4 space-y-5">
        <CountTabs
          label="Status"
          tabs={[
            [
              "",
              "All",
              data && data.stats.paid + data.stats.pending + data.stats.failed,
            ],
            ["paid", "Paid", data?.stats.paid],
            ["pending", "Not completed", data?.stats.pending],
            ["failed", "Failed", data?.stats.failed],
          ]}
          value={status}
          onChange={(status) => change({ status })}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <SearchBox
            label="Search by name, email, phone or payment ID"
            value={search}
            onChange={(search) => change({ search })}
          />
          <div className="sm:w-44">
            <select
              aria-label="Sort by"
              value={get("sort")}
              onChange={(event) => change({ sort: event.target.value })}
              className={`${controlClass(false)} text-base`}
            >
              {sorts.map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
      <ErrorText>{error}</ErrorText>

      <Results
        list={list}
        skeleton={<TableSkeleton />}
        total={data?.pagination.total}
        name="donation"
        empty="No donations yet. They show here as people give through the Donate page."
        onClear={
          status || search
            ? () => change({ status: "", search: "" })
            : undefined
        }
      >
        <div className={`overflow-hidden ${card}`}>
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className={th}>Donor</th>
                <th className={`text-right ${th}`}>Amount</th>
                <th className={`hidden sm:table-cell ${th}`}>Status</th>
                <th className={`hidden md:table-cell ${th}`}>Date</th>
                <th className={`hidden lg:table-cell ${th}`}>Razorpay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data?.donations.map((donation) => (
                <tr
                  key={donation._id}
                  className="transition-colors hover:bg-orange-50/60"
                >
                  <td className={`w-full ${td}`}>
                    <Donor donation={donation} />
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 md:hidden">
                      <span className="sm:hidden">
                        <StatusBadge status={donation.status} />
                      </span>
                      <span className="text-sm text-gray-600">
                        {dateTimeFormat.format(new Date(donation.createdAt))}
                      </span>
                    </div>
                  </td>
                  <td
                    className={`whitespace-nowrap text-right font-semibold tabular-nums ${td}`}
                  >
                    {rupees(donation.amount)}
                  </td>
                  <td className={`hidden sm:table-cell ${td}`}>
                    <StatusBadge status={donation.status} />
                  </td>
                  <td
                    className={`hidden whitespace-nowrap text-gray-600 md:table-cell ${td}`}
                  >
                    {dateTimeFormat.format(new Date(donation.createdAt))}
                  </td>
                  <td className={`hidden lg:table-cell ${td}`}>
                    {donation.razorpayPaymentId ? (
                      <a
                        href={razorpayLink(donation.razorpayPaymentId)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open payment ${donation.razorpayPaymentId} in Razorpay`}
                        className="inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap font-mono text-sm text-orange-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-orange-600"
                      >
                        {donation.razorpayPaymentId}
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                      </a>
                    ) : (
                      <span className="whitespace-nowrap text-sm text-gray-500">
                        No payment
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Pager
          page={page}
          totalPages={data?.pagination.pages ?? 1}
          onChange={(page) => change({ page })}
        />
      </Results>
    </section>
  );
}
