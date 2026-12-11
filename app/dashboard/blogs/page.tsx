"use client";

import { useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { controlClass } from "@/components/auth/Field";
import ArticleRow, { type MyArticles } from "@/components/dashboard/ArticleRow";
import Pager from "@/components/dashboard/Pager";
import {
  Filters,
  LoadFailed,
  PageTitle,
  primaryButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { ArticleRowsSkeleton } from "@/components/dashboard/skeletons";
import { Loading } from "@/components/Bones";
import { useLoad } from "@/hooks/useLoad";

const statuses = [
  ["all", "All"],
  ["published", "Published"],
  ["draft", "Drafts"],
  ["archived", "Archived"],
] as const;

type Status = (typeof statuses)[number][0];

const everything = { status: "all" as Status, search: "", page: 1 };

export default function MyArticlesPage() {
  const [query, setQuery] = useState(everything);
  const [text, setText] = useState("");
  const { status, search, page } = query;

  const params = new URLSearchParams({ status, search, page: String(page) });
  const { data, error, loading, reload } = useLoad<MyArticles>(
    `/api/blogs/my-blogs?${params}`,
  );
  const filtered = status !== "all" || search !== "";
  const total = data?.pagination.totalBlogs ?? 0;

  const deleted = () => {
    toast.success("Article deleted");
    // The last one on a page takes the page with it.
    if (data?.blogs.length === 1 && page > 1) {
      setQuery({ ...query, page: page - 1 });
    } else {
      reload();
    }
  };

  return (
    <>
      <PageTitle title="Your articles">
        <Link
          href="/write-blog"
          className={`w-full sm:w-auto ${primaryButton}`}
        >
          Write an article
        </Link>
      </PageTitle>

      <div className="mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        <Filters
          label="Show"
          options={statuses}
          value={status}
          onChange={(status) => setQuery({ ...query, status, page: 1 })}
        />
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery({ ...query, search: text.trim(), page: 1 });
          }}
          className="flex w-full gap-2 sm:w-96"
        >
          <input
            type="search"
            aria-label="Search your articles"
            placeholder="Search by title or tag"
            maxLength={100}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className={`${controlClass(false)} text-base`}
          />
          <button type="submit" className={`min-h-12 ${secondaryButton}`}>
            Search
          </button>
        </form>
      </div>

      {loading && (
        <Loading>
          <ArticleRowsSkeleton rows={6} />
        </Loading>
      )}
      {error && <LoadFailed message={error} retry={reload} />}

      {data && filtered && (
        <p role="status" className="mt-6 text-sm text-gray-600">
          {total} {total === 1 ? "article" : "articles"}
          {search && ` for “${search}”`}
          <button
            type="button"
            onClick={() => {
              setText("");
              setQuery(everything);
            }}
            className={`ml-3 min-h-8 ${textLink}`}
          >
            Clear
          </button>
        </p>
      )}
      {data && total === 0 && !filtered && (
        <p className="mt-8 max-w-prose text-gray-600">
          You have not written anything yet. Drafts are saved here too, so you
          can start now and publish later.
        </p>
      )}
      {!!data?.blogs.length && (
        <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200">
          {data.blogs.map((article) => (
            <ArticleRow
              key={article._id}
              article={article}
              onDeleted={deleted}
            />
          ))}
        </ul>
      )}
      {data && (
        <Pager
          page={page}
          totalPages={data.pagination.totalPages}
          onChange={(page) => setQuery({ ...query, page })}
        />
      )}
    </>
  );
}
