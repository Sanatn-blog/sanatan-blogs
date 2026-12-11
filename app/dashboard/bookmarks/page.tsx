"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import ArticleCard from "@/components/articles/ArticleCard";
import Pager from "@/components/dashboard/Pager";
import {
  LoadFailed,
  PageTitle,
  textLink,
} from "@/components/dashboard/ui";
import { CardsSkeleton } from "@/components/dashboard/skeletons";
import { Loading } from "@/components/Bones";
import { useLoad } from "@/hooks/useLoad";
import { useBookmark } from "@/hooks/useReaderActions";
import type { Article, ArticlePage } from "@/lib/articles";

/** The card stays after a click, so a wrong click can be taken back. */
function SavedButton({ article }: { article: Article }) {
  const { saved, busy, toggle } = useBookmark(article.id, true);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={saved}
      aria-label={`Save ${article.title}`}
      className={`relative z-10 -ml-2 mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-600 disabled:opacity-60 ${
        saved ? "text-orange-700" : "text-gray-700"
      }`}
    >
      <Bookmark
        className={`h-4 w-4 ${saved ? "fill-current" : ""}`}
        aria-hidden
      />
      {saved ? "Saved" : "Save again"}
    </button>
  );
}

export default function SavedArticlesPage() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useLoad<ArticlePage>(
    `/api/blogs/bookmarks?page=${page}`,
  );

  return (
    <>
      <PageTitle title="Saved articles" />

      {loading && (
        <Loading>
          <CardsSkeleton />
        </Loading>
      )}
      {error && <LoadFailed message={error} retry={reload} />}
      {data?.total === 0 && (
        <p className="mt-6 max-w-prose text-gray-600">
          Nothing saved yet. Press Save on an article to keep it here for later.{" "}
          <Link href="/blogs" className={textLink}>
            Find something to read
          </Link>
        </p>
      )}
      {!!data?.articles.length && (
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {data.articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              titleAs="h2"
              sizes="(min-width: 1280px) 384px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            >
              <SavedButton article={article} />
            </ArticleCard>
          ))}
        </div>
      )}
      {data && (
        <Pager page={page} totalPages={data.totalPages} onChange={setPage} />
      )}
    </>
  );
}
