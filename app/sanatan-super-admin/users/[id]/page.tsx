"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ChevronDown } from "lucide-react";
import Avatar from "@/components/articles/Avatar";
import Field, { controlClass } from "@/components/auth/Field";
import PasswordRules, {
  isStrongPassword,
} from "@/components/auth/PasswordRules";
import {
  ConfirmButton,
  ErrorText,
  Facts,
  Panel,
  SelectField,
  StatusBadge,
  count,
  roleNames,
  statusName,
} from "@/components/admin/ui";
import { Loading } from "@/components/Bones";
import { MemberSkeleton } from "@/components/admin/skeletons";
import {
  LoadFailed,
  primaryButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useLoad } from "@/hooks/useLoad";
import { ADMIN_PATH } from "@/lib/adminSession";
import { callApi } from "@/lib/callApi";
import { dateFormat, dateTimeFormat } from "@/lib/dates";

interface Member {
  _id: string;
  name: string;
  username?: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  role: string;
  status: string;
  bio?: string;
  createdAt: string;
  lastLogin?: string;
  emailVerified?: boolean;
  blogsCount: number;
  commentsCount: number;
  recentBlogs: {
    _id: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  recentComments: { _id: string; content: string; createdAt: string }[];
}

const statuses = ["approved", "pending", "suspended", "rejected"];

export default function AdminMemberPage() {
  const { id } = useParams<{ id: string }>();
  const { latest, error, reload } = useLoad<{ user: Member }>(
    `/api/admin/users/${id}`,
  );

  return (
    <>
      <Link
        href={`${ADMIN_PATH}/users`}
        className={`inline-flex min-h-11 items-center gap-2 ${textLink}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All members
      </Link>
      {error && <LoadFailed message={error} retry={reload} />}
      {!latest && !error && (
        <Loading>
          <MemberSkeleton />
        </Loading>
      )}
      {latest && <MemberDetails member={latest.user} onChanged={reload} />}
    </>
  );
}

interface PartProps {
  member: Member;
  onChanged: () => void;
}

function MemberDetails({ member, onChanged }: PartProps) {
  const { user: me } = useAdmin();
  const superAdmin = me?.role === "super_admin";
  const own = member._id === me?._id;
  const allowed = !own && (superAdmin || member.role !== "super_admin");

  return (
    <>
      <header className="mb-8 mt-4 flex flex-wrap items-center gap-x-5 gap-y-4">
        <Avatar name={member.name} src={member.avatar} size={64} />
        <div className="min-w-0 flex-1 basis-52">
          <h1 className="font-display text-3xl [overflow-wrap:anywhere] sm:text-4xl">
            {member.name}
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-3">
            <StatusBadge status={member.status} />
            <span className="text-gray-600">{roleNames[member.role]}</span>
          </div>
        </div>
        <Link
          href={`/authors/${member._id}`}
          className={`bg-white ${secondaryButton}`}
        >
          Public profile
        </Link>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_24rem] xl:grid-rows-[auto_auto_1fr]">
        <Panel title="Details" className="xl:col-start-1">
          <div className="px-5 pb-5">
            <Facts
              facts={[
                ["Email", member.email || "None"],
                ["Email confirmed", member.emailVerified ? "Yes" : "No"],
                ["Phone", member.phoneNumber || "None"],
                ["Username", member.username || "None"],
                ["Joined", dateFormat.format(new Date(member.createdAt))],
                [
                  "Last login",
                  member.lastLogin
                    ? dateTimeFormat.format(new Date(member.lastLogin))
                    : "Never",
                ],
              ]}
            />
          </div>
        </Panel>

        {/* Beside everything on wide screens, right after the details on others. */}
        <div className="space-y-6 xl:col-start-2 xl:row-span-3 xl:row-start-1">
          {allowed ? (
            <>
              <Access
                // Starts over from what was saved.
                key={`${member.status} ${member.role}`}
                member={member}
                onChanged={onChanged}
                canSetRole={superAdmin}
              />
              {(superAdmin || member.role === "user") && (
                <Panel title="Account">
                  <div className="divide-y divide-gray-200 border-t border-gray-200">
                    {superAdmin && (
                      <Profile member={member} onChanged={onChanged} />
                    )}
                    <Password member={member} />
                    {superAdmin && <Remove member={member} />}
                  </div>
                </Panel>
              )}
            </>
          ) : (
            <Panel title="Access">
              <p className="px-5 pb-5 text-gray-600">
                {own ? (
                  <>
                    This is your own account, so you cannot change its access.
                    Your password is in{" "}
                    <Link href={`${ADMIN_PATH}/settings`} className={textLink}>
                      Settings
                    </Link>
                    .
                  </>
                ) : (
                  "Only a super admin can change this account."
                )}
              </p>
            </Panel>
          )}
        </div>

        <Panel
          title={count(member.blogsCount, "article")}
          aside={<Latest shown={member.recentBlogs} of={member.blogsCount} />}
          className="xl:col-start-1"
        >
          {member.recentBlogs.length > 0 && (
            <ul className="divide-y divide-gray-200 border-t border-gray-200">
              {member.recentBlogs.map((article) => (
                <li key={article._id}>
                  <Link
                    href={`${ADMIN_PATH}/content/${article._id}`}
                    className="flex items-start justify-between gap-4 px-5 py-3.5 transition-colors hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600"
                  >
                    <span className="min-w-0">
                      <span className="line-clamp-2 font-medium [overflow-wrap:anywhere]">
                        {article.title || "Untitled article"}
                      </span>
                      <span className="mt-0.5 block text-sm text-gray-600">
                        {dateFormat.format(new Date(article.createdAt))}
                      </span>
                    </span>
                    <StatusBadge status={article.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title={count(member.commentsCount, "comment")}
          aside={
            <Latest shown={member.recentComments} of={member.commentsCount} />
          }
          className="xl:col-start-1"
        >
          {member.recentComments.length > 0 && (
            <ul className="divide-y divide-gray-200 border-t border-gray-200">
              {member.recentComments.map((comment) => (
                <li key={comment._id} className="px-5 py-3.5">
                  <p className="line-clamp-3 [overflow-wrap:anywhere]">
                    {comment.content}
                  </p>
                  <p className="mt-0.5 text-sm text-gray-600">
                    {dateFormat.format(new Date(comment.createdAt))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}

/** Says so when a list shows only the newest of them. */
function Latest({ shown, of }: { shown: unknown[]; of: number }) {
  if (shown.length === 0 || shown.length >= of) return null;
  return (
    <span className="text-sm text-gray-600">Newest {shown.length} shown</span>
  );
}

/** One row of the account panel, closed until it is needed. */
function Fold({
  title,
  text,
  children,
}: {
  title: string;
  text?: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 font-medium transition-colors hover:bg-orange-50/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-orange-600 [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown
          className="h-5 w-5 shrink-0 text-gray-500 transition-transform group-open:rotate-180"
          aria-hidden
        />
      </summary>
      <div className="px-5 pb-5 pt-1">
        {text && <p className="mb-5 text-sm text-gray-600">{text}</p>}
        {children}
      </div>
    </details>
  );
}

function Access({
  member,
  onChanged,
  canSetRole,
}: PartProps & { canSetRole: boolean }) {
  const [status, setStatus] = useState(member.status);
  const [role, setRole] = useState(member.role);
  const { run, busy, error } = useAction();
  const changed = status !== member.status || role !== member.role;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        callApi(`/api/admin/users/${member._id}`, "PATCH", {
          status,
          ...(canSetRole && { role }),
        }),
      "Access saved",
    );
    if (ok) onChanged();
  };

  return (
    <Panel title="Access">
      <form onSubmit={submit} className="space-y-5 px-5 pb-5">
        <p className="text-sm text-gray-600">
          Only active members can write, comment and use their dashboard.
        </p>
        <SelectField
          id="status"
          label="Status"
          value={status}
          options={statuses.map((s) => [s, statusName(s)] as const)}
          onChange={setStatus}
        />
        {canSetRole && (
          <SelectField
            id="role"
            label="Role"
            value={role}
            options={Object.entries(roleNames)}
            onChange={setRole}
          />
        )}
        {canSetRole && role !== "user" && role !== member.role && (
          <p className="text-sm text-gray-700">
            {role === "admin"
              ? "Admins can manage all articles, members and messages."
              : "Super admins can do everything, also change and remove other admins."}
          </p>
        )}
        <button
          type="submit"
          disabled={busy || !changed}
          className={primaryButton}
        >
          {busy ? "Saving..." : "Save access"}
        </button>
        <ErrorText>{error}</ErrorText>
      </form>
    </Panel>
  );
}

function Profile({ member, onChanged }: PartProps) {
  const [name, setName] = useState(member.name);
  const [bio, setBio] = useState(member.bio ?? "");
  const { run, busy, error } = useAction();
  const changed = name.trim() !== member.name || bio !== (member.bio ?? "");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        callApi(`/api/admin/users/${member._id}`, "PUT", {
          name: name.trim(),
          bio: bio.trim(),
        }),
      "Profile saved",
    );
    if (ok) onChanged();
  };

  return (
    <Fold
      title="Edit profile"
      text="Shown on their public page and next to their articles."
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="name"
          label="Name"
          required
          minLength={2}
          maxLength={50}
          autoComplete="off"
          value={name}
          onChange={setName}
        />
        <div>
          <label
            htmlFor="bio"
            className="mb-1.5 block text-sm font-medium text-gray-900"
          >
            About
          </label>
          <textarea
            id="bio"
            rows={4}
            maxLength={500}
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            className={`${controlClass(false)} py-3 text-base`}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !changed}
          className={primaryButton}
        >
          {busy ? "Saving..." : "Save profile"}
        </button>
        <ErrorText>{error}</ErrorText>
      </form>
    </Fold>
  );
}

function Password({ member }: { member: Member }) {
  const [password, setPassword] = useState("");
  const { run, busy, error } = useAction();

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const ok = await run(
      () =>
        callApi(`/api/admin/users/${member._id}/reset-password`, "POST", {
          newPassword: password,
        }),
      "Password changed",
    );
    if (ok) setPassword("");
  };

  return (
    <Fold
      title="Set a new password"
      text="If they cannot use “Forgot password?” themselves. They are not told, so pass it on."
    >
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="new-password"
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
        />
        <PasswordRules password={password} />
        <button
          type="submit"
          disabled={busy || !isStrongPassword(password)}
          className={primaryButton}
        >
          {busy ? "Saving..." : "Set password"}
        </button>
        <ErrorText>{error}</ErrorText>
      </form>
    </Fold>
  );
}

function Remove({ member }: { member: Member }) {
  const router = useRouter();
  const { run, busy, error } = useAction();

  const remove = async () => {
    const ok = await run(
      () => callApi(`/api/admin/users/${member._id}`, "DELETE"),
      `${member.name} deleted`,
    );
    if (ok) router.push(`${ADMIN_PATH}/users`);
  };

  return (
    <Fold title="Delete account">
      {member.blogsCount > 0 ? (
        <p className="text-gray-600">
          This member has {count(member.blogsCount, "article")}. Delete those
          first, or suspend the account instead.
        </p>
      ) : (
        <ConfirmButton
          label="Delete account"
          question={`Delete the account of ${member.name}? This cannot be undone.`}
          disabled={busy}
          onConfirm={remove}
        />
      )}
      <ErrorText>{error}</ErrorText>
    </Fold>
  );
}
