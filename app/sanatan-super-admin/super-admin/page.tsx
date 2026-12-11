"use client";

import { useState } from "react";
import Link from "next/link";
import Avatar from "@/components/articles/Avatar";
import Field from "@/components/auth/Field";
import {
  ConfirmButton,
  ErrorText,
  StatusBadge,
  card,
  count,
  roleNames,
} from "@/components/admin/ui";
import { Section } from "@/components/dashboard/settings/Section";
import {
  LoadFailed,
  PageTitle,
  Skeleton,
  primaryButton,
  secondaryButton,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useLoad } from "@/hooks/useLoad";
import { callApi } from "@/lib/callApi";

interface Member {
  _id: string;
  name: string;
  email?: string;
  avatar?: string;
  role: string;
  status: string;
}

export default function AdminsPage() {
  const { user } = useAdmin();

  if (user?.role !== "super_admin") {
    return (
      <>
        <PageTitle title="Admins" />
        <p className="mt-4 text-gray-600">Only super admins can open this.</p>
      </>
    );
  }
  return <Admins />;
}

function Admins() {
  const supers = useLoad<{ users: Member[] }>(
    "/api/admin/users?role=super_admin&limit=100",
  );
  const admins = useLoad<{ users: Member[] }>(
    "/api/admin/users?role=admin&limit=100",
  );
  const error = supers.error ?? admins.error;
  const people = supers.latest &&
    admins.latest && [...supers.latest.users, ...admins.latest.users];

  return (
    <>
      <PageTitle title="Admins" />
      <p className="mt-2 max-w-prose text-gray-600">
        Admins manage articles, members and messages. Super admins can also
        change and remove other admins.
      </p>

      {error && (
        <LoadFailed
          message={error}
          retry={() => {
            supers.reload();
            admins.reload();
          }}
        />
      )}
      {!people && !error && <Skeleton rows={3} />}
      {people && (
        <ul className={`mt-8 divide-y divide-gray-200 ${card}`}>
          {people.map((person) => (
            <li
              key={person._id}
              className="flex flex-wrap items-center gap-x-4 gap-y-3 px-5 py-4"
            >
              <Avatar name={person.name} src={person.avatar} size={40} />
              <div className="min-w-0 flex-1">
                <p className="break-words font-semibold">{person.name}</p>
                <p className="break-all text-sm text-gray-600">
                  {person.email}
                </p>
              </div>
              {person.status !== "approved" && (
                <StatusBadge status={person.status} />
              )}
              <span className="text-sm text-gray-700">
                {roleNames[person.role]}
              </span>
              <Link
                href={`/sanatan-super-admin/users/${person._id}`}
                aria-label={`Manage ${person.name}`}
                className={secondaryButton}
              >
                Manage
              </Link>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-12">
        <AddAdmin onAdded={admins.reload} />
        <CleanUp />
      </div>
    </>
  );
}

function AddAdmin({ onAdded }: { onAdded: () => void }) {
  const [email, setEmail] = useState("");
  const { run, busy, error } = useAction();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const wanted = email.trim().toLowerCase();
    const ok = await run(async () => {
      const { users } = await callApi<{ users: Member[] }>(
        `/api/admin/users?${new URLSearchParams({ search: wanted, limit: "100" })}`,
      );
      const member = users.find((user) => user.email === wanted);
      if (!member) throw new Error("No member has this email.");
      if (member.role !== "user") {
        throw new Error(`${member.name} is already an admin.`);
      }
      await callApi("/api/admin/super-admin", "POST", {
        action: "promote_to_admin",
        data: { userId: member._id },
      });
    }, `${wanted} is now an admin`);
    if (!ok) return;
    setEmail("");
    onAdded();
  };

  return (
    <Section
      id="add-admin"
      title="Add an admin"
      text="They need an account on the site first."
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="admin-email"
          label="Email of the member"
          type="email"
          required
          autoComplete="off"
          value={email}
          onChange={setEmail}
        />
        <button type="submit" disabled={busy} className={primaryButton}>
          {busy ? "Adding..." : "Make admin"}
        </button>
        <ErrorText>{error}</ErrorText>
      </form>
    </Section>
  );
}

function CleanUp() {
  const [removed, setRemoved] = useState<number>();
  const { run, busy, error } = useAction();

  const clean = () =>
    run(async () => {
      const { results } = await callApi<{
        results: { orphanedCommentsRemoved: number };
      }>("/api/admin/super-admin", "POST", {
        action: "system_maintenance",
        data: { action: "cleanup_orphaned_data" },
      });
      setRemoved(results.orphanedCommentsRemoved);
    }, "Clean-up finished");

  return (
    <Section
      id="clean-up"
      title="Clean up"
      text="Deletes comments that are not attached to any article."
    >
      <ConfirmButton
        label="Clean up"
        question="Delete comments without an article? This cannot be undone."
        disabled={busy}
        onConfirm={clean}
      />
      {removed !== undefined && (
        <p role="status" className="mt-4 text-gray-700">
          {removed === 0
            ? "There was nothing to delete."
            : `${count(removed, "comment")} deleted.`}
        </p>
      )}
      <ErrorText>{error}</ErrorText>
    </Section>
  );
}
