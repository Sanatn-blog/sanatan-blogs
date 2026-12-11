"use client";

import { useState } from "react";
import { controlClass } from "@/components/auth/Field";
import {
  CountTabs,
  Dialog,
  ErrorText,
  Results,
  SearchBox,
  StatusBadge,
  card,
  count,
  solidDangerButton,
  statusName,
  td,
  th,
} from "@/components/admin/ui";
import { TableSkeleton } from "@/components/admin/skeletons";
import Pager from "@/components/dashboard/Pager";
import { PageTitle, secondaryButton } from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { callApi } from "@/lib/callApi";
import { dateFormat } from "@/lib/dates";
import { downloadCsv } from "@/lib/downloadCsv";

interface Subscriber {
  _id: string;
  email: string;
  status: string;
  subscribedAt: string;
}

interface Subscribers {
  subscriptions: Subscriber[];
  pagination: { total: number; pages: number };
  /** By status, of everyone the search matches. */
  stats: { active: number; unsubscribed: number };
}

const sorts = [
  ["", "Newest first"],
  ["oldest", "Oldest first"],
  ["email", "Email, A to Z"],
] as const;

const day = (date: string) => dateFormat.format(new Date(date));

export default function AdminSubscribersPage() {
  const { get, page, query, change } = useListParams();
  const list = useLoad<Subscribers>(`/api/admin/subscriptions?${query}`);
  const { run, busy, error, clearError } = useAction();
  const [removing, setRemoving] = useState<Subscriber>();

  const data = list.latest;
  const status = get("status");
  const search = get("search");
  const total = data?.pagination.total ?? 0;

  const download = () =>
    run(async () => {
      const params = new URLSearchParams(query);
      params.set("page", "1");
      params.set("limit", String(total));
      const all = await callApi<Subscribers>(
        `/api/admin/subscriptions?${params}`,
      );
      downloadCsv(
        "subscribers",
        ["Email", "Status", "Since"],
        all.subscriptions.map((subscriber) => [
          subscriber.email,
          statusName(subscriber.status),
          day(subscriber.subscribedAt),
        ]),
      );
    }, `Downloaded ${count(total, "subscriber")}`);

  const remove = async ({ email }: Subscriber) => {
    const ok = await run(
      () =>
        callApi(
          `/api/admin/subscriptions?email=${encodeURIComponent(email)}`,
          "DELETE",
        ),
      "Subscriber removed",
    );
    if (!ok) return;
    setRemoving(undefined);
    if (page > 1 && data?.subscriptions.length === 1) {
      change({ page: page - 1 });
    } else {
      list.reload();
    }
  };

  return (
    <>
      <PageTitle title="Subscribers">
        <button
          type="button"
          disabled={busy || total === 0}
          onClick={download}
          className={`bg-white ${secondaryButton}`}
        >
          Download CSV
        </button>
      </PageTitle>
      <p className="mt-2 text-gray-600">
        People who signed up to get new articles by email.
      </p>

      <div className="mt-6 space-y-5">
        <CountTabs
          label="Status"
          tabs={[
            ["", "All", data && data.stats.active + data.stats.unsubscribed],
            ["active", statusName("active"), data?.stats.active],
            [
              "unsubscribed",
              statusName("unsubscribed"),
              data?.stats.unsubscribed,
            ],
          ]}
          value={status}
          onChange={(status) => change({ status })}
        />
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
          <SearchBox
            label="Search by email"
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
      {!removing && <ErrorText>{error}</ErrorText>}

      <Results
        list={list}
        skeleton={<TableSkeleton />}
        total={data?.pagination.total}
        name="subscriber"
        empty="No subscribers yet. Visitors can sign up at the bottom of every page."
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
                <th className={th}>Email</th>
                <th className={`hidden sm:table-cell ${th}`}>Status</th>
                <th className={`hidden sm:table-cell ${th}`}>Since</th>
                <th className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data?.subscriptions.map((subscriber) => (
                <tr
                  key={subscriber._id}
                  className="transition-colors hover:bg-orange-50/60"
                >
                  <td className={`w-full break-all ${td}`}>
                    <span className="font-medium">{subscriber.email}</span>
                    <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 sm:hidden">
                      <StatusBadge status={subscriber.status} />
                      <span className="text-sm text-gray-600">
                        {day(subscriber.subscribedAt)}
                      </span>
                    </div>
                  </td>
                  <td className={`hidden sm:table-cell ${td}`}>
                    <StatusBadge status={subscriber.status} />
                  </td>
                  <td
                    className={`hidden whitespace-nowrap text-gray-600 sm:table-cell ${td}`}
                  >
                    {day(subscriber.subscribedAt)}
                  </td>
                  <td className={`text-right ${td}`}>
                    <button
                      type="button"
                      aria-label={`Remove ${subscriber.email}`}
                      onClick={() => {
                        clearError();
                        setRemoving(subscriber);
                      }}
                      className="min-h-11 rounded-lg px-3 text-sm font-semibold text-red-700 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-orange-600"
                    >
                      Remove
                    </button>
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

      {removing && (
        <Dialog title="Remove subscriber" onClose={() => setRemoving(undefined)}>
          <p className="break-words">
            Remove <span className="font-semibold">{removing.email}</span> from
            the list? This cannot be undone.
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button
              type="button"
              onClick={() => setRemoving(undefined)}
              className={secondaryButton}
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={() => remove(removing)}
              className={solidDangerButton}
            >
              Remove
            </button>
          </div>
          <ErrorText>{error}</ErrorText>
        </Dialog>
      )}
    </>
  );
}
