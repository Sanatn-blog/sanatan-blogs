"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FileText } from "lucide-react";
import { controlClass } from "@/components/auth/Field";
import {
  ConfirmButton,
  Dialog,
  ErrorText,
  Facts,
  Results,
  SearchBox,
  StatusBadge,
  card,
  checkbox,
  count,
  td,
  th,
} from "@/components/admin/ui";
import Pager from "@/components/dashboard/Pager";
import {
  Filters,
  PageTitle,
  primaryButton,
  quietButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import { CATEGORIES } from "@/lib/articleRules";
import { callApi } from "@/lib/callApi";
import { dateFormat } from "@/lib/dates";

interface Article {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  /** Null once the account is deleted. */
  author: { _id: string; name: string } | null;
  category?: string | null;
  status: string;
  views: number;
  likes: number;
  comments: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface Articles {
  articles: Article[];
  total: number;
  totalPages: number;
  counts: Record<string, number>;
}

const filters = [
  ["", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
  ["archived", "Archived"],
  ["banned", "Blocked"],
] as const;

/** How each action is described once it is done. */
const done: Record<string, string> = {
  publish: "published",
  unpublish: "moved to drafts",
  archive: "archived",
  ban: "blocked",
  unban: "unblocked and moved to drafts",
  delete: "deleted",
};

const day = (date: string) => dateFormat.format(new Date(date));

export default function AdminArticlesPage() {
  const { get, page, query, change } = useListParams();
  const list = useLoad<Articles>(`/api/admin/blogs?${query}`);
  const { run, busy, error, clearError } = useAction();
  const [selected, setSelected] = useState<string[]>([]);
  const [open, setOpen] = useState<Article>();

  useEffect(() => setSelected([]), [query]);

  const data = list.latest;
  const articles = data?.articles ?? [];
  const status = get("status");
  const category = get("category");
  const search = get("search");
  const filtered = !!(status || category || search);
  const allSelected =
    articles.length > 0 && selected.length === articles.length;

  const act = async (action: string, ids: string[]) => {
    const name = ids.length === 1 ? "Article" : count(ids.length, "article");
    const ok = await run(
      () =>
        // On its own, publishing also tells the author.
        action === "publish" && ids.length === 1
          ? callApi(`/api/admin/blogs/${ids[0]}/publish`, "POST")
          : callApi("/api/admin/blogs/bulk-action", "POST", {
              action,
              blogIds: ids,
            }),
      `${name} ${done[action]}`,
    );
    if (!ok) return;
    setSelected([]);
    setOpen(undefined);
    // The last ones on a page take the page with them.
    if (page > 1 && ids.length === articles.length) change({ page: page - 1 });
    else list.reload();
  };

  const toggle = (id: string) =>
    setSelected((ids) =>
      ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id],
    );

  return (
    <>
      <PageTitle title="Articles">
        <Link
          href="/write-blog"
          className={`w-full sm:w-auto ${primaryButton}`}
        >
          Write an article
        </Link>
      </PageTitle>

      <div className="mt-8 space-y-4">
        <Filters
          label="Status"
          options={filters.map(
            ([value, name]) =>
              [
                value,
                value && data ? `${name} (${data.counts[value] ?? 0})` : name,
              ] as const,
          )}
          value={status as (typeof filters)[number][0]}
          onChange={(status) => change({ status })}
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <SearchBox
            label="Search by title or tag"
            value={search}
            onChange={(search) => change({ search })}
          />
          <div className="sm:w-56">
            <select
              aria-label="Category"
              value={category}
              onChange={(event) => change({ category: event.target.value })}
              className={`${controlClass(false)} text-base`}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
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
          {[
            ["publish", "Publish"],
            ["unpublish", "Move to drafts"],
            ["archive", "Archive"],
          ].map(([action, name]) => (
            <button
              key={action}
              type="button"
              disabled={busy}
              onClick={() => act(action, selected)}
              className={secondaryButton}
            >
              {name}
            </button>
          ))}
          <ConfirmButton
            label="Delete"
            question={`Delete ${count(selected.length, "article")}? This cannot be undone.`}
            disabled={busy}
            onConfirm={() => act("delete", selected)}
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
      {!open && <ErrorText>{error}</ErrorText>}

      <Results
        list={list}
        total={data?.total}
        name="article"
        empty="No one has written an article yet."
        onClear={
          filtered
            ? () => change({ status: "", category: "", search: "" })
            : undefined
        }
      >
        <div className={`overflow-hidden ${card}`}>
          <table className="w-full">
            <thead className="border-b border-gray-200 bg-gray-50">
              <tr>
                <th className={`w-12 ${th}`}>
                  <input
                    type="checkbox"
                    aria-label="Select all on this page"
                    checked={allSelected}
                    onChange={() =>
                      setSelected(allSelected ? [] : articles.map((a) => a._id))
                    }
                    className={checkbox}
                  />
                </th>
                <th className={th}>Article</th>
                <th className={`hidden md:table-cell ${th}`}>Status</th>
                <th className={`hidden xl:table-cell ${th}`}>Views</th>
                <th className={`hidden xl:table-cell ${th}`}>Created</th>
                <th className={th}>
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {articles.map((article) => {
                const checked = selected.includes(article._id);
                return (
                  <tr
                    key={article._id}
                    className={checked ? "bg-orange-50" : undefined}
                  >
                    <td className={td}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${article.title}`}
                        checked={checked}
                        onChange={() => toggle(article._id)}
                        className={checkbox}
                      />
                    </td>
                    <td className={td}>
                      <div className="flex items-center gap-4">
                        <Cover src={article.featuredImage} />
                        <div className="min-w-0">
                          <p className="line-clamp-2 font-semibold [overflow-wrap:anywhere]">
                            {article.title}
                          </p>
                          <p className="mt-0.5 break-words text-sm text-gray-600">
                            {article.author?.name ?? "Deleted member"}
                            {article.category && `, ${article.category}`}
                          </p>
                          <div className="mt-2 md:hidden">
                            <StatusBadge status={article.status} />
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className={`hidden md:table-cell ${td}`}>
                      <StatusBadge status={article.status} />
                    </td>
                    <td className={`hidden tabular-nums xl:table-cell ${td}`}>
                      {article.views.toLocaleString("en-IN")}
                    </td>
                    <td
                      className={`hidden whitespace-nowrap text-gray-600 xl:table-cell ${td}`}
                    >
                      {day(article.createdAt)}
                    </td>
                    <td className={`text-right ${td}`}>
                      <button
                        type="button"
                        aria-label={`Manage ${article.title}`}
                        onClick={() => {
                          clearError();
                          setOpen(article);
                        }}
                        className={secondaryButton}
                      >
                        Manage
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <Pager
          page={page}
          totalPages={data?.totalPages ?? 1}
          onChange={(page) => change({ page })}
        />
      </Results>

      {open && (
        <Dialog title="Article" onClose={() => setOpen(undefined)}>
          <div className="flex items-start justify-between gap-4">
            <p className="min-w-0 break-words text-lg font-semibold">
              {open.title}
            </p>
            <StatusBadge status={open.status} />
          </div>
          {open.excerpt && (
            <p className="mt-2 line-clamp-4 break-words text-gray-600">
              {open.excerpt}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/write-blog?edit=${open._id}`}
              className={secondaryButton}
            >
              Edit
            </Link>
            {open.status === "published" && (
              <Link
                href={`/blogs/${open.slug}`}
                target="_blank"
                className={secondaryButton}
              >
                View on the site
              </Link>
            )}
          </div>

          <div className="my-6 border-y border-gray-200 py-6">
            <Facts
              facts={[
                [
                  "Author",
                  open.author ? (
                    <Link
                      href={`/sanatan-super-admin/users/${open.author._id}`}
                      className={textLink}
                    >
                      {open.author.name}
                    </Link>
                  ) : (
                    "Deleted member"
                  ),
                ],
                ["Category", open.category || "None"],
                ["Views", open.views.toLocaleString("en-IN")],
                ["Likes", open.likes.toLocaleString("en-IN")],
                ["Comments", open.comments.toLocaleString("en-IN")],
                ["Created", day(open.createdAt)],
                [
                  "Published",
                  open.publishedAt ? day(open.publishedAt) : "Not published",
                ],
                ["Last changed", day(open.updatedAt)],
              ]}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            {(open.status === "banned"
              ? [["unban", "Unblock"]]
              : [
                  open.status === "published"
                    ? ["unpublish", "Move to drafts"]
                    : ["publish", "Publish"],
                  ...(open.status === "archived"
                    ? []
                    : [["archive", "Archive"]]),
                ]
            ).map(([action, name]) => (
              <button
                key={action}
                type="button"
                disabled={busy}
                onClick={() => act(action, [open._id])}
                className={secondaryButton}
              >
                {name}
              </button>
            ))}
            {open.status !== "banned" && (
              <ConfirmButton
                label="Block"
                question="Block this article? It leaves the site, and the author cannot publish it again."
                disabled={busy}
                onConfirm={() => act("ban", [open._id])}
              />
            )}
            <ConfirmButton
              label="Delete"
              question="Delete this article? This cannot be undone."
              disabled={busy}
              onConfirm={() => act("delete", [open._id])}
            />
          </div>
          <ErrorText>{error}</ErrorText>
        </Dialog>
      )}
    </>
  );
}

function Cover({ src }: { src?: string }) {
  const box = "hidden h-12 w-18 shrink-0 rounded-md sm:flex";
  return src ? (
    <Image
      src={src}
      alt=""
      width={96}
      height={64}
      unoptimized={!src.includes("//res.cloudinary.com/")}
      className={`${box} object-cover`}
    />
  ) : (
    <span className={`${box} items-center justify-center bg-orange-50`}>
      <FileText className="h-5 w-5 text-orange-700" aria-hidden />
    </span>
  );
}
