"use client";

import { useState } from "react";
import {
  ConfirmButton,
  CountTabs,
  Dialog,
  ErrorText,
  Results,
  SearchBox,
  StatusBadge,
  card,
  statusName,
} from "@/components/admin/ui";
import { MessagesSkeleton } from "@/components/admin/skeletons";
import Avatar from "@/components/articles/Avatar";
import Pager from "@/components/dashboard/Pager";
import {
  PageTitle,
  primaryButton,
  secondaryButton,
} from "@/components/dashboard/ui";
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
  /** By status, of every message the search matches. */
  stats: Record<string, number>;
}

const statuses = ["new", "read", "replied", "archived"];

/** What an open message can be moved to, by what it is now. */
const moves: Record<string, (readonly [status: string, name: string])[]> = {
  new: [["replied", "Mark as replied"], ["archived", "Archive"]],
  read: [
    ["replied", "Mark as replied"],
    ["archived", "Archive"],
    ["new", "Mark as new"],
  ],
  replied: [["archived", "Archive"], ["read", "Not replied yet"]],
  archived: [["read", "Take out of the archive"]],
};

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

      <div className="mt-6 space-y-5">
        <CountTabs
          label="Status"
          tabs={[
            [
              "",
              "All",
              data && statuses.reduce((sum, s) => sum + data.stats[s], 0),
            ],
            ...statuses.map(
              (value) =>
                [value, statusName(value), data?.stats[value]] as const,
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
      {!open && <ErrorText>{error}</ErrorText>}

      <Results
        list={list}
        skeleton={<MessagesSkeleton />}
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
            const unread = message.status === "new";
            const weight = unread ? "font-bold" : "font-medium";
            return (
              <li key={message._id}>
                <button
                  type="button"
                  onClick={() => show(message)}
                  className="flex w-full items-start gap-4 px-5 py-4 text-left transition-colors hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
                >
                  <span className="relative shrink-0">
                    <Avatar name={message.name} size={40} />
                    {unread && (
                      <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full bg-orange-600 ring-2 ring-white" />
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className={`min-w-0 truncate ${weight}`}>
                        {message.name}
                      </span>
                      <span className="text-sm text-gray-600">
                        {when(message.createdAt)}
                      </span>
                    </span>
                    <span className={`mt-0.5 block truncate ${weight}`}>
                      {message.subject}
                    </span>
                    <span className="mt-0.5 flex items-center gap-4">
                      <span className="min-w-0 flex-1 truncate text-sm text-gray-600">
                        {message.message}
                      </span>
                      <StatusBadge status={message.status} />
                    </span>
                  </span>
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
          <div className="flex items-start gap-4">
            <Avatar name={open.name} size={44} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold [overflow-wrap:anywhere]">
                {open.name}
              </p>
              <p className="text-sm text-gray-600 [overflow-wrap:anywhere]">
                {open.email}
              </p>
              <p className="text-sm text-gray-600">{when(open.createdAt)}</p>
            </div>
            <StatusBadge status={open.status} />
          </div>
          <h3 className="mt-6 text-lg font-semibold [overflow-wrap:anywhere]">
            {open.subject}
          </h3>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed [overflow-wrap:anywhere]">
            {open.message}
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-gray-200 pt-6">
            <a
              href={`mailto:${open.email}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`}
              className={primaryButton}
            >
              Reply by email
            </a>
            {moves[open.status]?.map(([status, name]) => (
              <button
                key={status}
                type="button"
                disabled={busy}
                onClick={() =>
                  run(
                    () => setStatus(open, status),
                    `Moved to ${statusName(status)}`,
                  )
                }
                className={secondaryButton}
              >
                {name}
              </button>
            ))}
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
