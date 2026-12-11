"use client";

import { useState } from "react";
import {
  ConfirmButton,
  Dialog,
  ErrorText,
  Results,
  SearchBox,
  SelectField,
  StatusBadge,
  card,
  statusName,
} from "@/components/admin/ui";
import Pager from "@/components/dashboard/Pager";
import { Filters, PageTitle, primaryButton } from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { callApi } from "@/lib/callApi";
import { dateTimeFormat } from "@/lib/dates";

interface Message {
  _id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
}

interface Messages {
  contacts: Message[];
  pagination: { total: number; pages: number };
  stats: Record<string, number>;
}

const statuses = ["new", "read", "replied", "archived"];

const when = (date: string) => dateTimeFormat.format(new Date(date));

export default function AdminMessagesPage() {
  const { get, page, query, change } = useListParams();
  const list = useLoad<Messages>(`/api/admin/contacts?${query}`);
  const { run, busy, error, clearError } = useAction();
  const [open, setOpen] = useState<Message>();

  const data = list.latest;
  const status = get("status");
  const search = get("search");

  const setStatus = (message: Message, status: string) =>
    callApi(`/api/contact/${message._id}`, "PATCH", { status }).then(() => {
      setOpen((open) =>
        open?._id === message._id ? { ...open, status } : open,
      );
      list.reload();
    });

  const show = (message: Message) => {
    clearError();
    setOpen(message);
    if (message.status === "new") {
      // If this fails the message stays new, which is no reason to interrupt.
      setStatus(message, "read").catch((error) =>
        console.error("Mark as read:", error),
      );
    }
  };

  const remove = async (message: Message) => {
    const ok = await run(
      () => callApi(`/api/contact/${message._id}`, "DELETE"),
      "Message deleted",
    );
    if (!ok) return;
    setOpen(undefined);
    if (page > 1 && data?.contacts.length === 1) change({ page: page - 1 });
    else list.reload();
  };

  return (
    <>
      <PageTitle title="Messages" />
      <p className="mt-2 text-gray-600">Sent from the contact page.</p>

      <div className="mt-8 space-y-4">
        <Filters
          label="Status"
          options={[
            ["", "All"],
            ...statuses.map(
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
          label="Search name, email, subject"
          value={search}
          onChange={(search) => change({ search })}
        />
      </div>

      <Results
        list={list}
        total={data?.pagination.total}
        name="message"
        empty="No messages yet."
        onClear={
          status || search
            ? () => change({ status: "", search: "" })
            : undefined
        }
      >
        <ul className={`divide-y divide-gray-200 overflow-hidden ${card}`}>
          {data?.contacts.map((message) => {
            const weight = message.status === "new" ? "font-bold" : "";
            return (
              <li key={message._id}>
                <button
                  type="button"
                  onClick={() => show(message)}
                  className="flex w-full flex-col items-start gap-x-6 gap-y-2 px-5 py-4 text-left hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600 sm:flex-row"
                >
                  <span className="w-full min-w-0 shrink-0 sm:w-48">
                    <span className={`block truncate ${weight}`}>
                      {message.name}
                    </span>
                    <span className="block text-sm text-gray-600">
                      {when(message.createdAt)}
                    </span>
                  </span>
                  <span className="w-full min-w-0 flex-1">
                    <span className={`block truncate ${weight}`}>
                      {message.subject}
                    </span>
                    <span className="block truncate text-sm text-gray-600">
                      {message.message}
                    </span>
                  </span>
                  <StatusBadge status={message.status} />
                </button>
              </li>
            );
          })}
        </ul>
        <Pager
          page={page}
          totalPages={data?.pagination.pages ?? 1}
          onChange={(page) => change({ page })}
        />
      </Results>

      {open && (
        <Dialog title="Message" onClose={() => setOpen(undefined)}>
          <p className="break-words text-lg font-semibold">{open.subject}</p>
          <p className="mt-1 break-words text-sm text-gray-600">
            {open.name} ({open.email}), {when(open.createdAt)}
          </p>
          <p className="mt-5 whitespace-pre-wrap break-words leading-relaxed">
            {open.message}
          </p>
          <a
            href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}
            className={`mt-6 ${primaryButton}`}
          >
            Reply by email
          </a>
          <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-gray-200 pt-6">
            <div className="w-48">
              <SelectField
                id="message-status"
                label="Status"
                value={open.status}
                disabled={busy}
                options={statuses.map((s) => [s, statusName(s)] as const)}
                onChange={(status) =>
                  run(
                    () => setStatus(open, status),
                    `Marked as ${statusName(status).toLowerCase()}`,
                  )
                }
              />
            </div>
            <ConfirmButton
              label="Delete"
              question="Delete this message? This cannot be undone."
              disabled={busy}
              onConfirm={() => remove(open)}
            />
          </div>
          <ErrorText>{error}</ErrorText>
        </Dialog>
      )}
    </>
  );
}
