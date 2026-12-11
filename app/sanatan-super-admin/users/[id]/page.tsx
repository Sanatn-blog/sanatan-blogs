"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import Avatar from "@/components/articles/Avatar";
import Field, { controlClass } from "@/components/auth/Field";
import PasswordRules, {
  isStrongPassword,
} from "@/components/auth/PasswordRules";
import {
  ConfirmButton,
  ErrorText,
  Facts,
  SelectField,
  StatusBadge,
  card,
  count,
  roleNames,
  statusName,
} from "@/components/admin/ui";
import { Section } from "@/components/dashboard/settings/Section";
import {
  LoadFailed,
  Skeleton,
  primaryButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useLoad } from "@/hooks/useLoad";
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
    slug: string;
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
        href="/sanatan-super-admin/users"
        className={`inline-flex min-h-11 items-center gap-2 ${textLink}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All members
      </Link>
      {error && <LoadFailed message={error} retry={reload} />}
      {!latest && !error && <Skeleton rows={5} />}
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
  const allowed = superAdmin || member.role !== "super_admin";

  return (
    <>
      <header className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-4">
        <Avatar name={member.name} src={member.avatar} size={72} />
        <div className="min-w-0 flex-1">
          <h1 className="break-words font-display text-3xl sm:text-4xl">
            {member.name}
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <StatusBadge status={member.status} />
            <span className="text-gray-600">{roleNames[member.role]}</span>
          </div>
        </div>
        <Link href={`/authors/${member._id}`} className={secondaryButton}>
          Public profile
        </Link>
      </header>

      <div className={`mt-8 p-6 ${card}`}>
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

      <div className="mt-10 grid gap-x-10 gap-y-10 pb-12 xl:grid-cols-2">
        <section aria-labelledby="member-articles">
          <h2 id="member-articles" className="font-display text-2xl">
            {count(member.blogsCount, "article")}
          </h2>
          {member.recentBlogs.length > 0 && (
            <ul className={`mt-4 divide-y divide-gray-200 ${card}`}>
              {member.recentBlogs.map((article) => (
                <li
                  key={article._id}
                  className="flex items-start justify-between gap-4 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <Link
                      href={
                        article.status === "published"
                          ? `/blogs/${article.slug}`
                          : `/write-blog?edit=${article._id}`
                      }
                      className="break-words font-medium underline-offset-4 hover:text-orange-700 hover:underline"
                    >
                      {article.title}
                    </Link>
                    <p className="text-sm text-gray-600">
                      {dateFormat.format(new Date(article.createdAt))}
                    </p>
                  </div>
                  <StatusBadge status={article.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
        <section aria-labelledby="member-comments">
          <h2 id="member-comments" className="font-display text-2xl">
            {count(member.commentsCount, "comment")}
          </h2>
          {member.recentComments.length > 0 && (
            <ul className={`mt-4 divide-y divide-gray-200 ${card}`}>
              {member.recentComments.map((comment) => (
                <li key={comment._id} className="px-5 py-3.5">
                  <p className="line-clamp-3 break-words">{comment.content}</p>
                  <p className="text-sm text-gray-600">
                    {dateFormat.format(new Date(comment.createdAt))}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {own ? (
        <p className="border-t border-gray-200 pt-8 text-gray-600">
          This is your own account. You can change it in{" "}
          <Link href="/dashboard/settings" className={textLink}>
            your settings
          </Link>
          .
        </p>
      ) : !allowed ? (
        <p className="border-t border-gray-200 pt-8 text-gray-600">
          Only a super admin can change this account.
        </p>
      ) : (
        <>
          <Access member={member} onChanged={onChanged} canSetRole={superAdmin} />
          {superAdmin && <Profile member={member} onChanged={onChanged} />}
          {(superAdmin || member.role === "user") && (
            <Password member={member} />
          )}
          {superAdmin && <Remove member={member} />}
        </>
      )}
    </>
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
    <Section
      id="access"
      title="Access"
      text="Only active members can write, comment and use their dashboard."
    >
      <form onSubmit={submit} className="space-y-5">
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
    </Section>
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
    <Section
      id="profile"
      title="Profile"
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
    </Section>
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
    <Section
      id="password"
      title="New password"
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
    </Section>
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
    if (ok) router.push("/sanatan-super-admin/users");
  };

  return (
    <Section id="delete" title="Delete account">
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
    </Section>
  );
}
