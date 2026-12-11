"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronRight, ExternalLink, FileText } from "lucide-react";
import { controlClass } from "@/components/auth/Field";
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
  td,
  th,
} from "@/components/admin/ui";
import { TableSkeleton } from "@/components/admin/skeletons";
import Pager from "@/components/dashboard/Pager";
import {
  PageTitle,
  quietButton,
  secondaryButton,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useListParams } from "@/hooks/useListParams";
import { useLoad } from "@/hooks/useLoad";
import {
  articleActions,
  changeArticles,
  type ArticleAction,
} from "@/lib/adminArticles";
import { ADMIN_PATH } from "@/lib/adminSession";
import { CATEGORIES } from "@/lib/articleRules";
import { dateFormat } from "@/lib/dates";

interface Article {
  _id: string;
  title: string;
  featuredImage?: string;
  /** Null once the account is deleted. */
  author: { _id: string; name: string } | null;
  category?: string | null;
  status: string;
  views: number;
  comments: number;
  createdAt: string;
}

interface Articles {
  articles: Article[];
  total: number;
  totalPages: number;
  /** By status, of every article the category and the search match. */
  counts: Record<string, number>;
}

const statuses = [
  ["published", "Published"],
  ["draft", "Drafts"],
  ["archived", "Archived"],
  ["banned", "Blocked"],
] as const;

const sorts = [
  ["", "Newest first"],
  ["oldest", "Oldest first"],
  ["changed", "Last changed"],
  ["views", "Most viewed"],
  ["title", "Title, A to Z"],
] as const;

const select = `${controlClass(false)} text-base`;

const number = (n: number) => n.toLocaleString("en-IN");

const day = (date: string) => dateFormat.format(new Date(date));

export default function AdminArticlesPage() {
  const { get, page, query, change } = useListParams();
  const list = useLoad<Articles>(`/api/admin/blogs?${query}`);
  const { run, busy, error } = useAction();
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => setSelected([]), [query]);

  const data = list.latest;
  const articles = data?.articles ?? [];
  const status = get("status");
  const category = get("category");
  const search = get("search");
  const filtered = !!(status || category || search);
  const allSelected =
    articles.length > 0 && selected.length === articles.length;

  const act = async (action: ArticleAction) => {
    const ok = await run(
      () => changeArticles(action, selected),
      `${count(selected.length, "article")} ${articleActions[action]}`,
    );
    if (!ok) return;
    setSelected([]);
    // The last ones on a page take the page with them.
    if (page > 1 && allSelected) change({ page: page - 1 });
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
          target="_blank"
          className={`gap-2 bg-white ${secondaryButton}`}
        >
          Write on the site
          <ExternalLink className="h-4 w-4" aria-hidden />
        </Link>
      </PageTitle>

      <div className="mt-6 space-y-5">
        <CountTabs
          label="Status"
          tabs={[
            [
              "",
              "All",
              data &&
                Object.values(data.counts).reduce((sum, n) => sum + n, 0),
            ],
            ...statuses.map(
              ([value, name]) =>
                [value, name, data && (data.counts[value] ?? 0)] as const,
            ),
          ]}
          value={status}
          onChange={(status) => change({ status })}
        />
        <div className="grid grid-cols-2 gap-3 sm:flex">
          <div className="col-span-2 sm:mr-auto">
            <SearchBox
              label="Search by title or tag"
              value={search}
              onChange={(search) => change({ search })}
            />
          </div>
          <div className="sm:w-48">
            <select
              aria-label="Category"
              value={category}
              onChange={(event) => change({ category: event.target.value })}
              className={select}
            >
              <option value="">All categories</option>
              {CATEGORIES.map((category) => (
                <option key={category}>{category}</option>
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
          {(
            [
              ["publish", "Publish"],
              ["unpublish", "Move to drafts"],
              ["archive", "Archive"],
            ] as const
          ).map(([action, name]) => (
            <button
              key={action}
              type="button"
              disabled={busy}
              onClick={() => act(action)}
              className={secondaryButton}
            >
              {name}
            </button>
          ))}
          <ConfirmButton
            label="Delete"
            question={`Delete ${count(selected.length, "article")}? This cannot be undone.`}
            disabled={busy}
            onConfirm={() => act("delete")}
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
        skeleton={<TableSkeleton lead="cover" checkbox />}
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
                <th className={`hidden text-right lg:table-cell ${th}`}>
                  Views
                </th>
                <th className={`hidden text-right xl:table-cell ${th}`}>
                  Comments
                </th>
                <th className={`hidden lg:table-cell ${th}`}>Created</th>
                <td className={td} />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {articles.map((article) => {
                const checked = selected.includes(article._id);
                return (
                  <tr
                    key={article._id}
                    // The link on the title covers the row.
                    className={`relative transition-colors ${
                      checked ? "bg-orange-50" : "hover:bg-orange-50/60"
                    }`}
                  >
                    <td className={td}>
                      <input
                        type="checkbox"
                        aria-label={`Select ${article.title}`}
                        checked={checked}
                        onChange={() => toggle(article._id)}
                        className={`relative z-[1] ${checkbox}`}
                      />
                    </td>
                    <td className={`w-full ${td}`}>
                      <div className="flex items-center gap-4">
                        <Cover src={article.featuredImage} />
                        <div className="min-w-0">
                          <Link
                            href={`${ADMIN_PATH}/content/${article._id}`}
                            className="font-semibold after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-orange-600"
                          >
                            <span className="line-clamp-2 [overflow-wrap:anywhere]">
                              {article.title || "Untitled article"}
                            </span>
                          </Link>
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
                    <td
                      className={`hidden text-right tabular-nums lg:table-cell ${td}`}
                    >
                      {number(article.views)}
                    </td>
                    <td
                      className={`hidden text-right tabular-nums xl:table-cell ${td}`}
                    >
                      {number(article.comments)}
                    </td>
                    <td
                      className={`hidden whitespace-nowrap text-gray-600 lg:table-cell ${td}`}
                    >
                      {day(article.createdAt)}
                    </td>
                    <td className={td}>
                      <ChevronRight
                        className="h-5 w-5 text-gray-500"
                        aria-hidden
                      />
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
