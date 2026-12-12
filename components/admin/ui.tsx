"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { controlClass } from "@/components/auth/Field";
import { Loading } from "@/components/Bones";
import {
  LoadFailed,
  quietButton,
  secondaryButton,
} from "@/components/dashboard/ui";

/** Small pieces every admin page uses. */

export const roleNames: Record<string, string> = {
  user: "Member",
  admin: "Admin",
  super_admin: "Super admin",
};

const good = "bg-green-100 text-green-900";
const waiting = "bg-amber-100 text-amber-900";
const bad = "bg-red-100 text-red-900";
const quiet = "bg-gray-100 text-gray-800";

/** What each status in the database is called on screen. */
const statuses: Record<string, [name: string, look: string]> = {
  published: ["Published", good],
  draft: ["Draft", waiting],
  archived: ["Archived", quiet],
  banned: ["Blocked", bad],
  approved: ["Active", good],
  pending: ["Waiting", waiting],
  rejected: ["Rejected", bad],
  suspended: ["Suspended", bad],
  new: ["New", waiting],
  read: ["Read", quiet],
  replied: ["Replied", good],
  active: ["Subscribed", good],
  unsubscribed: ["Unsubscribed", quiet],
  paid: ["Paid", good],
  failed: ["Failed", bad],
  // A donation checkout that was opened and not finished.
  created: ["Not completed", waiting],
  attempted: ["Not completed", waiting],
};

export const statusName = (status: string) => statuses[status]?.[0] ?? status;

export function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${
        statuses[status]?.[1] ?? quiet
      }`}
    >
      {statusName(status)}
    </span>
  );
}

export const dangerButton =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg border border-red-300 px-4 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60";

export const solidDangerButton =
  "inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-red-700 px-4 text-sm font-semibold text-white transition-colors hover:bg-red-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-60";

export const card = "rounded-xl border border-gray-200 bg-white";
export const th =
  "px-4 py-3 text-left text-sm font-medium text-gray-600 first:pl-5 last:pr-5";
export const td = "px-4 py-3.5 align-middle first:pl-5 last:pr-5";
export const checkbox = "block h-5 w-5 cursor-pointer accent-orange-700";

/** "1,234 articles" */
export const count = (n: number, one: string) =>
  `${n.toLocaleString("en-IN")} ${n === 1 ? one : `${one}s`}`;

/** A total in a grid of them: its name, the number and a line under it. */
export function Tile({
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

/** A titled card. */
export function Panel({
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

/** Tabs that filter a list, each with how many it holds. */
export function CountTabs({
  label,
  tabs,
  value,
  onChange,
}: {
  label: string;
  /** Without its total until that is loaded. */
  tabs: readonly (readonly [value: string, name: string, total?: number])[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex gap-x-6 overflow-x-auto border-b border-gray-300 [scrollbar-width:none]"
    >
      {tabs.map(([tab, name, total]) => (
        <button
          key={tab}
          type="button"
          aria-pressed={tab === value}
          onClick={() => onChange(tab)}
          className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-0.5 transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600 ${
            tab === value
              ? "border-orange-700 font-semibold text-gray-900"
              : "border-transparent text-gray-600 hover:text-gray-900"
          }`}
        >
          {name}
          {total === undefined ? (
            <span className="h-5 w-7 rounded-full bg-gray-200/70" />
          ) : (
            <span className="rounded-full bg-gray-200/70 px-2 py-0.5 text-xs font-medium tabular-nums text-gray-800">
              {total.toLocaleString("en-IN")}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

/** Searches once typing pauses. */
export function SearchBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const [text, setText] = useState(value);
  const sent = useRef(value);
  const change = useRef(onChange);
  useEffect(() => {
    change.current = onChange;
  });

  // Follow outside changes, such as a "Clear" button.
  useEffect(() => {
    if (value === sent.current) return;
    sent.current = value;
    setText(value);
  }, [value]);

  useEffect(() => {
    const next = text.trim();
    if (next === sent.current) return;
    const timer = setTimeout(() => {
      sent.current = next;
      change.current(next);
    }, 350);
    return () => clearTimeout(timer);
  }, [text]);

  return (
    <div className="relative w-full sm:w-80">
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500"
        aria-hidden
      />
      <input
        type="search"
        aria-label={label}
        placeholder={label}
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
        className={`${controlClass(false)} pl-11 text-base`}
      />
    </div>
  );
}

/**
 * A list that is loading, failed, empty or there. While the next page loads,
 * the last one stays in place, faded.
 */
export function Results({
  list,
  total,
  name,
  empty,
  skeleton,
  onClear,
  children,
}: {
  list: { loading: boolean; error?: string; latest?: unknown; reload: () => void };
  total?: number;
  /** What the list holds, for "12 articles". */
  name: string;
  empty: string;
  /** Shown until the list is there for the first time. */
  skeleton: React.ReactNode;
  /** Given while filters are on. */
  onClear?: () => void;
  children: React.ReactNode;
}) {
  if (list.error) return <LoadFailed message={list.error} retry={list.reload} />;
  if (!list.latest) return <Loading>{skeleton}</Loading>;
  if (total === 0) {
    return (
      <div className={`mt-6 px-6 py-14 text-center text-gray-600 ${card}`}>
        <p>{onClear ? "Nothing matches these filters." : empty}</p>
        {onClear && (
          <button
            type="button"
            onClick={onClear}
            className={`mt-4 ${secondaryButton}`}
          >
            Clear filters
          </button>
        )}
      </div>
    );
  }
  return (
    <div
      aria-busy={list.loading}
      className={`mt-6 transition-opacity ${list.loading ? "opacity-60" : ""}`}
    >
      <p role="status" className="mb-3 text-sm text-gray-600">
        {count(total ?? 0, name)}
      </p>
      {children}
    </div>
  );
}

export function ErrorText({ children }: { children: string }) {
  if (!children) return null;
  return (
    <p
      role="alert"
      className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
    >
      {children}
    </p>
  );
}

/** A button that asks once more before it does something hard to undo. */
export function ConfirmButton({
  label,
  question,
  disabled,
  onConfirm,
}: {
  label: string;
  question: string;
  disabled?: boolean;
  onConfirm: () => void;
}) {
  const [asking, setAsking] = useState(false);

  if (!asking) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={() => setAsking(true)}
        className={dangerButton}
      >
        {label}
      </button>
    );
  }
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 rounded-lg bg-red-50 px-4 py-3"
    >
      <p className="min-w-48 flex-1 text-sm text-red-900">{question}</p>
      <button
        type="button"
        autoFocus
        disabled={disabled}
        onClick={() => setAsking(false)}
        className={quietButton}
      >
        Cancel
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          setAsking(false);
          onConfirm();
        }}
        className={solidDangerButton}
      >
        {label}
      </button>
    </div>
  );
}

/** Open for as long as it is rendered. */
export function Dialog({
  title,
  onClose,
  children,
}: {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.documentElement.style.overflow = "";
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      // Only a press that starts on the backdrop, not a text selection
      // dragged out of the dialog.
      onPointerDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-xl overflow-y-auto rounded-2xl bg-white text-gray-900 shadow-2xl backdrop:bg-black/50"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-gray-200 bg-white px-6 py-3">
        <h2 id={id} className="font-display text-2xl">
          {title}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="-mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-gray-600 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-orange-600"
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div className="px-6 py-6">{children}</div>
    </dialog>
  );
}

export function SelectField({
  id,
  label,
  value,
  options,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  options: readonly (readonly [value: string, name: string])[];
  disabled?: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-gray-900"
      >
        {label}
      </label>
      <select
        id={id}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className={`${controlClass(false)} text-base disabled:bg-gray-100`}
      >
        {options.map(([option, name]) => (
          <option key={option} value={option}>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Name and value pairs. */
export function Facts({
  facts,
  short,
}: {
  facts: (readonly [name: string, value: React.ReactNode])[];
  /** The values are short, so two fit side by side on phones too. */
  short?: boolean;
}) {
  return (
    <dl
      className={`grid gap-x-8 gap-y-4 ${short ? "grid-cols-2" : "sm:grid-cols-2"}`}
    >
      {facts.map(([name, value]) => (
        <div key={name} className="min-w-0">
          <dt className="text-sm text-gray-600">{name}</dt>
          <dd className="mt-0.5 break-words text-gray-900">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
