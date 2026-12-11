"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Avatar from "@/components/articles/Avatar";
import Field from "@/components/auth/Field";
import {
  ConfirmButton,
  ErrorText,
  Panel,
  StatusBadge,
  count,
} from "@/components/admin/ui";
import { Loading } from "@/components/Bones";
import { AdminsSkeleton } from "@/components/admin/skeletons";
import {
  LoadFailed,
  PageTitle,
  primaryButton,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useLoad } from "@/hooks/useLoad";
import { ADMIN_PATH } from "@/lib/adminSession";
import { callApi } from "@/lib/callApi";
import { dateTimeFormat } from "@/lib/dates";

interface Member {
  _id: string;
  name: string;
  email?: string;
  avatar?: string;
  role: string;
  status: string;
  lastLogin?: string;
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
  const loaded = supers.latest && admins.latest;

  return (
    <>
      <PageTitle title="Admins" />
      {error && (
        <LoadFailed
          message={error}
          retry={() => {
            supers.reload();
            admins.reload();
          }}
        />
      )}
      {!loaded && !error && (
        <Loading>
          <AdminsSkeleton />
        </Loading>
      )}
      {loaded && (
        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="min-w-0 space-y-6">
            <People
              title="Super admins"
              text="They can do everything, also change and remove other admins."
              people={supers.latest!.users}
            />
            <People
              title="Admins"
              text="They manage articles, members and messages. Open one to change or take away their access."
              people={admins.latest!.users}
              empty="No admins yet. Add one by email."
            />
          </div>
          <div className="min-w-0 space-y-6">
            <AddAdmin onAdded={admins.reload} />
            <CleanUp />
          </div>
        </div>
      )}
    </>
  );
}

function People({
  title,
  text,
  people,
  empty,
}: {
  title: string;
  text: string;
  people: Member[];
  empty?: string;
}) {
  const { user: me } = useAdmin();

  return (
    <Panel
      title={title}
      aside={
        <span className="text-sm tabular-nums text-gray-600">
          {people.length}
        </span>
      }
    >
      <p className="px-5 pb-4 text-sm text-gray-600">{text}</p>
      {people.length === 0 ? (
        <p className="border-t border-gray-200 px-5 py-5">{empty}</p>
      ) : (
        <ul className="divide-y divide-gray-200 border-t border-gray-200">
          {people.map((person) => (
            <li key={person._id}>
              <Link
                href={`${ADMIN_PATH}/users/${person._id}`}
                className="flex items-center gap-4 px-5 py-3.5 transition-colors hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
              >
                <Avatar name={person.name} src={person.avatar} size={40} />
                <span className="min-w-0 flex-1">
                  <span className="block [overflow-wrap:anywhere]">
                    <span className="font-semibold">{person.name}</span>
                    {person._id === me?._id && (
                      <span className="ml-2 text-sm text-gray-600">You</span>
                    )}
                  </span>
                  <span className="block break-all text-sm text-gray-600">
                    {person.email}
                  </span>
                  <span className="block text-sm text-gray-600">
                    {person.lastLogin
                      ? `Last login ${dateTimeFormat.format(new Date(person.lastLogin))}`
                      : "Never logged in"}
                  </span>
                </span>
                {person.status !== "approved" && (
                  <StatusBadge status={person.status} />
                )}
                <ChevronRight
                  className="h-5 w-5 shrink-0 text-gray-500"
                  aria-hidden
                />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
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
    <Panel title="Add an admin">
      <form onSubmit={submit} className="space-y-5 px-5 pb-5">
        <p className="text-sm text-gray-600">
          They need an account on the site first. You can take the access away
          again at any time.
        </p>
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
    </Panel>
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
    <Panel title="Clean up">
      <div className="px-5 pb-5">
        <p className="mb-5 text-sm text-gray-600">
          Deletes comments that are not attached to any article.
        </p>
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
      </div>
    </Panel>
  );
}
