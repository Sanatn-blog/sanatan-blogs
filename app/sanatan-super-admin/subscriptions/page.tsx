"use client";

import { useState } from "react";
import {
  Dialog,
  ErrorText,
  Results,
  SearchBox,
  StatusBadge,
  card,
  count,
  dangerButton,
  solidDangerButton,
  statusName,
  td,
  th,
} from "@/components/admin/ui";
import Pager from "@/components/dashboard/Pager";
import {
  Filters,
  PageTitle,
  secondaryButton,
} from "@/components/dashboard/ui";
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
  stats: { active: number; unsubscribed: number };
}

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

      <div className="mt-8 space-y-4">
        <Filters
          label="Status"
          options={[
            ["", "All"],
            ...(["active", "unsubscribed"] as const).map(
              (value) =>
                [
                  value,
                  data
                    ? `${statusName(value)} (${data.stats[value]})`
                    : statusName(value),
                ] as const,
            ),
          ]}
          value={status}
          onChange={(status) => change({ status })}
        />
        <SearchBox
          label="Search by email"
          value={search}
          onChange={(search) => change({ search })}
        />
      </div>
      {!removing && <ErrorText>{error}</ErrorText>}

      <Results
        list={list}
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
                <th className={`hidden md:table-cell ${th}`}>Since</th>
                <th className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {data?.subscriptions.map((subscriber) => (
                <tr key={subscriber._id}>
                  <td className={`break-all ${td}`}>
                    {subscriber.email}
                    <div className="mt-1.5 sm:hidden">
                      <StatusBadge status={subscriber.status} />
                    </div>
                  </td>
                  <td className={`hidden sm:table-cell ${td}`}>
                    <StatusBadge status={subscriber.status} />
                  </td>
                  <td
                    className={`hidden whitespace-nowrap text-gray-600 md:table-cell ${td}`}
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
                      className={dangerButton}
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
