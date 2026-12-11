"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { controlClass } from "@/components/auth/Field";
import AddMember from "@/components/admin/AddMember";
import {
  ConfirmButton,
  CountTabs,
  ErrorText,
  Results,
  SearchBox,
  StatusBadge,
  card,
  checkbox,
  count,
  roleNames,
  statusName,
  td,
  th,
} from "@/components/admin/ui";
import { TableSkeleton } from "@/components/admin/skeletons";
import Avatar from "@/components/articles/Avatar";
import Pager from "@/components/dashboard/Pager";
import {
  PageTitle,
  primaryButton,
  quietButton,
  secondaryButton,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useAdmin } from "@/hooks/useAdmin";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { ADMIN_PATH } from "@/lib/adminSession";
import { callApi } from "@/lib/callApi";
import { dateFormat } from "@/lib/dates";
import { downloadCsv } from "@/lib/downloadCsv";

interface Member {
  _id: string;
  name: string;
  email?: string;
  phoneNumber?: string;
  avatar?: string;
  role: string;
  status: string;
  emailVerified?: boolean;
  articles: number;
  createdAt: string;
  lastLogin?: string;
}

interface Members {
  users: Member[];
  pagination: { totalPages: number; totalUsers: number };
  /** By status, of everyone the role and the search match. */
  counts: Record<string, number>;
}

const statuses = ["pending", "approved", "suspended", "rejected"];

const sorts = [
  ["", "Newest first"],
  ["oldest", "Oldest first"],
  ["name", "Name, A to Z"],
  ["login", "Last login"],
] as const;

const select = `${controlClass(false)} text-base`;

const day = (date?: string) =>
  date ? dateFormat.format(new Date(date)) : "Never";

export default function AdminMembersPage() {
  const { user: me } = useAdmin();
  const { get, page, query, change } = useListParams();
  const list = useLoad<Members>(`/api/admin/users?limit=20&${query}`);
  const { run, busy, error } = useAction();
  const [selected, setSelected] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);

  useEffect(() => setSelected([]), [query]);

  const data = list.latest;
  const members = data?.users ?? [];
  const total = data?.pagination.totalUsers ?? 0;
  const status = get("status");
  const role = get("role");
  const search = get("search");

  // Changing several accounts at once is for super admins, and never includes
  // their own, so that they cannot lock themselves out.
  const canSelect = me?.role === "super_admin";
  const selectable = members.filter((member) => member._id !== me?._id);
  const allSelected =
    selectable.length > 0 && selected.length === selectable.length;

  const approve = async (member: Member) => {
    const ok = await run(
      () =>
        callApi(`/api/admin/users/${member._id}`, "PATCH", {
          status: "approved",
        }),
      `${member.name} approved`,
    );
    if (ok) list.reload();
  };

  const setSelectedStatus = async (action: string, done: string) => {
    const ok = await run(
      () =>
        callApi("/api/admin/super-admin", "POST", {
          action: "bulk_user_action",
          data: { action, userIds: selected },
        }),
      `${count(selected.length, "member")} ${done}`,
    );
    if (!ok) return;
    setSelected([]);
    list.reload();
  };

  const download = () =>
    run(async () => {
      const params = new URLSearchParams(query);
      params.set("page", "1");
      params.set("limit", String(total));
      const all = await callApi<Members>(`/api/admin/users?${params}`);
      downloadCsv(
        "members",
        [
          "Name",
          "Email",
          "Phone",
          "Role",
          "Status",
          "Articles",
          "Joined",
          "Last login",
        ],
        all.users.map((member) => [
          member.name,
          member.email ?? "",
          member.phoneNumber ?? "",
          roleNames[member.role],
          statusName(member.status),
          member.articles,
          day(member.createdAt),
          day(member.lastLogin),
        ]),
      );
    }, `Downloaded ${count(total, "member")}`);

  return (
    <>
      <PageTitle title="Members">
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            disabled={busy || total === 0}
            onClick={download}
            className={`min-h-12 bg-white ${secondaryButton}`}
          >
            Download CSV
          </button>
          <button
            type="button"
            onClick={() => setAdding(true)}
            className={primaryButton}
          >
            Add a member
          </button>
        </div>
      </PageTitle>

      <div className="mt-6 space-y-5">
        <CountTabs
          label="Status"
          tabs={[
            [
              "",
              "All",
              data && statuses.reduce((sum, s) => sum + data.counts[s], 0),
            ],
            ...statuses.map(
              (value) =>
                [value, statusName(value), data?.counts[value]] as const,
            ),
          ]}
          value={status}
          onChange={(status) => change({ status })}
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <div className="col-span-2 sm:mr-auto">
            <SearchBox
              label="Search by name or email"
              value={search}
              onChange={(search) => change({ search })}
            />
          </div>
          <div className="sm:w-40">
            <select
              aria-label="Role"
              value={role}
              onChange={(event) => change({ role: event.target.value })}
              className={select}
            >
              <option value="">All roles</option>
              {Object.entries(roleNames).map(([value, name]) => (
                <option key={value} value={value}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:w-44">
            <select
              aria-label="Sort by"
              value={get("sort")}
              onChange={(event) => change({ sort: event.target.value })}
              className={select}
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

      {selected.length > 0 && (
        <div
          className={`sticky top-20 z-10 mt-6 flex flex-wrap items-center gap-3 px-5 py-3 shadow-md lg:top-4 ${card}`}
        >
          <p role="status" className="mr-2 font-semibold">
            {selected.length} selected
          </p>
          <button
            type="button"
            disabled={busy}
            onClick={() => setSelectedStatus("approve", "approved")}
            className={secondaryButton}
          >
            Approve
          </button>
          <ConfirmButton
            label="Suspend"
            question={`Suspend ${count(selected.length, "member")}? They will not be able to use their accounts.`}
            disabled={busy}
            onConfirm={() => setSelectedStatus("suspend", "suspended")}
          />
          <button
            type="button"
            onClick={() => setSelected([])}
            className={`ml-auto ${quietButton}`}
          >
            Clear selection
          </button>
        </div>
      )}
      <ErrorText>{error}</ErrorText>

      <Results
        list={list}
        skeleton={<TableSkeleton lead="avatar" checkbox={canSelect} />}
        total={data && total}
        name="member"
        empty="No members yet."
        onClear={
          status || role || search
            ? () => change({ status: "", role: "", search: "" })
            : undefined
        }
      >
        <div className={`overflow-hidden ${card}`}>
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                {canSelect && (
                  <th className={`w-12 ${th}`}>
                    <input
                      type="checkbox"
                      aria-label="Select all on this page"
                      checked={allSelected}
                      onChange={() =>
                        setSelected(
                          allSelected ? [] : selectable.map((m) => m._id),
                        )
                      }
                      className={checkbox}
                    />
                  </th>
                )}
                <th className={th}>Member</th>
                <th className={`hidden md:table-cell ${th}`}>Status</th>
                <th className={`hidden text-right lg:table-cell ${th}`}>
                  Articles
                </th>
                <th className={`hidden lg:table-cell ${th}`}>Joined</th>
                <th className={`hidden whitespace-nowrap xl:table-cell ${th}`}>
                  Last login
                </th>
                <th className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {members.map((member) => {
                const checked = selected.includes(member._id);
                const approveButton = member.status === "pending" && (
                  <button
                    type="button"
                    disabled={busy}
                    aria-label={`Approve ${member.name}`}
                    onClick={() => approve(member)}
                    className={`relative z-[1] bg-white ${secondaryButton}`}
                  >
                    Approve
                  </button>
                );
                return (
                  <tr
                    key={member._id}
                    // The link on the name covers the row.
                    className={`relative transition-colors ${
                      checked ? "bg-orange-50" : "hover:bg-orange-50/60"
                    }`}
                  >
                    {canSelect && (
                      <td className={td}>
                        {member._id !== me?._id && (
                          <input
                            type="checkbox"
                            aria-label={`Select ${member.name}`}
                            checked={checked}
                            onChange={() =>
                              setSelected(
                                checked
                                  ? selected.filter((id) => id !== member._id)
                                  : [...selected, member._id],
                              )
                            }
                            className={`relative z-[1] ${checkbox}`}
                          />
                        )}
                      </td>
                    )}
                    <td className={`w-full ${td}`}>
                      <div className="flex items-center gap-4">
                        <div className="hidden sm:block">
                          <Avatar
                            name={member.name}
                            src={member.avatar}
                            size={40}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="[overflow-wrap:anywhere]">
                            <Link
                              href={`${ADMIN_PATH}/users/${member._id}`}
                              className="font-semibold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-orange-600"
                            >
                              {member.name}
                            </Link>
                            {member.role !== "user" && (
                              <span className="ml-2 whitespace-nowrap rounded-full bg-[#4a1206] px-2 py-0.5 text-xs font-medium text-white">
                                {roleNames[member.role]}
                              </span>
                            )}
                            {member._id === me?._id && (
                              <span className="ml-2 text-sm text-gray-600">
                                You
                              </span>
                            )}
                          </p>
                          <p className="break-all text-sm text-gray-600">
                            {member.email ?? member.phoneNumber}
                          </p>
                          <div className="mt-2 md:hidden">
                            <Status member={member} />
                          </div>
                          {approveButton && (
                            <div className="mt-3 sm:hidden">{approveButton}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className={`hidden md:table-cell ${td}`}>
                      <Status member={member} />
                    </td>
                    <td
                      className={`hidden text-right tabular-nums lg:table-cell ${td} ${
                        member.articles ? "" : "text-gray-500"
                      }`}
                    >
                      {member.articles.toLocaleString("en-IN")}
                    </td>
                    <td
                      className={`hidden whitespace-nowrap text-gray-600 lg:table-cell ${td}`}
                    >
                      {day(member.createdAt)}
                    </td>
                    <td
                      className={`hidden whitespace-nowrap text-gray-600 xl:table-cell ${td}`}
                    >
                      {day(member.lastLogin)}
                    </td>
                    <td className={td}>
                      <div className="flex items-center justify-end gap-3">
                        {approveButton && (
                          <div className="hidden sm:block">{approveButton}</div>
                        )}
                        <ChevronRight
                          className="h-5 w-5 shrink-0 text-gray-500"
                          aria-hidden
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pager
          page={page}
          totalPages={data?.pagination.totalPages ?? 1}
          onChange={(page) => change({ page })}
        />
      </Results>

      {adding && (
        <AddMember
          canAddAdmins={canSelect}
          onClose={() => setAdding(false)}
          onAdded={() => {
            setAdding(false);
            list.reload();
          }}
        />
      )}
    </>
  );
}

function Status({ member }: { member: Member }) {
  return (
    <>
      <StatusBadge status={member.status} />
      {member.status === "pending" && !member.emailVerified && (
        <span className="mt-1 block whitespace-nowrap text-xs text-gray-600">
          Email not confirmed
        </span>
      )}
    </>
  );
}
