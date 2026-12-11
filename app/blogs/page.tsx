import { Suspense } from "react";
import Link from "next/link";
import { Eye, MessageCircle } from "lucide-react";
import ArticleCard from "@/components/articles/ArticleCard";
import LikeButton from "@/components/articles/LikeButton";
import SearchForm from "@/components/articles/SearchForm";
import {
  getArticlePage,
  getCategories,
  type ArticleQuery,
} from "@/lib/articles";
import { tiro } from "@/lib/fonts";

export { metadata } from "./metadata";

export const dynamic = "force-dynamic";

const grid = "grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3";
const textLink =
  "font-semibold text-orange-700 underline-offset-4 hover:underline";

/** The filters live in the URL, so results can be shared and Back works. */
function listUrl(query: Partial<ArticleQuery>): string {
  const params = new URLSearchParams();
  if (query.search) params.set("search", query.search);
  if (query.category) params.set("category", query.category);
  if (query.sort === "popular") params.set("sort", "popular");
  if (query.page && query.page > 1) params.set("page", String(query.page));
  const text = params.toString();
  return text ? `/blogs?${text}` : "/blogs";
}

async function Categories({ query }: { query: ArticleQuery }) {
  const categories = await getCategories();
  if (categories.length === 0) return null;

  return (
    <nav aria-label="Categories">
      <ul className="flex flex-wrap gap-2">
        {["", ...categories].map((category) => {
          const active = category === query.category;
          return (
            <li key={category}>
              <Link
                href={listUrl({ ...query, category, page: 1 })}
                aria-current={active ? "true" : undefined}
                className={`inline-flex min-h-10 items-center rounded-full border px-4 text-sm transition-colors ${
                  active
                    ? "border-[#4a1206] bg-[#4a1206] font-medium text-white"
                    : "border-gray-300 text-gray-700 hover:border-orange-600 hover:text-orange-700"
                }`}
              >
                {category || "All"}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function Pagination({
  query,
  totalPages,
}: {
  query: ArticleQuery;
  totalPages: number;
}) {
  if (totalPages <= 1) return null;

  const { page } = query;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (n) => n === 1 || n === totalPages || Math.abs(n - page) <= 1,
  );
  const box =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg px-3 tabular-nums";
  const step = `${box} border border-gray-300 text-gray-900 hover:border-orange-600 hover:text-orange-700`;

  return (
    <nav
      aria-label="Pages"
      className="mt-14 flex flex-wrap items-center justify-center gap-1.5"
    >
      {page > 1 && (
        <Link href={listUrl({ ...query, page: page - 1 })} className={step}>
          Previous
        </Link>
      )}
      {pages.map((n, i) => (
        <span key={n} className="contents">
          {i > 0 && n - pages[i - 1] > 1 && (
            <span className="px-1 text-gray-500">…</span>
          )}
          <Link
            href={listUrl({ ...query, page: n })}
            aria-label={`Page ${n}`}
            aria-current={n === page ? "page" : undefined}
            className={
              n === page
                ? `${box} bg-[#4a1206] font-semibold text-white`
                : `${box} text-gray-700 hover:bg-orange-50`
            }
          >
            {n}
          </Link>
        </span>
      ))}
      {page < totalPages && (
        <Link href={listUrl({ ...query, page: page + 1 })} className={step}>
          Next
        </Link>
      )}
    </nav>
  );
}

function Message({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="py-16">
      <h2 className="font-display text-3xl text-gray-900">{title}</h2>
      <p className="mt-3 max-w-lg text-gray-600">{children}</p>
    </div>
  );
}

async function Results({ query }: { query: ArticleQuery }) {
  const result = await getArticlePage(query);
  const filtered = !!(query.search || query.category);

  if (!result) {
    return (
      <Message title="Articles did not load">
        We could not reach the library just now.{" "}
        {/* A plain link, so the retry is a full page load. */}
        <a href={listUrl(query)} className={textLink}>
          Try again
        </a>
      </Message>
    );
  }

  if (result.articles.length === 0) {
    return (
      <Message title="No articles found">
        {query.search && "Check the spelling or try a whole word. "}
        {!query.search && query.category && (
          <>Nothing is published in {query.category} yet. </>
        )}
        {!filtered && result.total === 0 ? (
          "Nothing is published yet."
        ) : (
          <Link href="/blogs" className={textLink}>
            See all articles
          </Link>
        )}
      </Message>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-gray-200 pb-4 text-sm text-gray-600">
        <p role="status">
          {result.total} {result.total === 1 ? "article" : "articles"}
          {query.category && ` in ${query.category}`}
          {query.search && ` for “${query.search}”`}
          {filtered && (
            <Link href="/blogs" className={`ml-3 ${textLink}`}>
              Clear
            </Link>
          )}
        </p>
        <nav aria-label="Sort order" className="flex gap-5">
          {(["newest", "popular"] as const).map((sort) => (
            <Link
              key={sort}
              href={listUrl({ ...query, sort, page: 1 })}
              aria-current={sort === query.sort ? "true" : undefined}
              className={
                sort === query.sort
                  ? "font-semibold text-gray-900 underline decoration-orange-600 decoration-2 underline-offset-8"
                  : "hover:text-orange-700"
              }
            >
              {sort === "newest" ? "Newest" : "Most read"}
            </Link>
          ))}
        </nav>
      </div>

      <div className={`${grid} mt-8`}>
        {result.articles.map((article, index) => (
          <ArticleCard
            key={article.id}
            article={article}
            titleAs="h2"
            showExcerpt
            eager={index < 3}
            sizes="(min-width: 1280px) 384px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          >
            <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
              <LikeButton
                articleId={article.id}
                title={article.title}
                likes={article.likes}
              />
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <MessageCircle className="h-4 w-4" aria-hidden />
                {article.comments}
                <span className="sr-only">comments</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Eye className="h-4 w-4" aria-hidden />
                {article.views}
                <span className="sr-only">views</span>
              </span>
            </div>
          </ArticleCard>
        ))}
      </div>

      <Pagination query={query} totalPages={result.totalPages} />
    </>
  );
}

function ResultsSkeleton() {
  return (
    <div role="status" aria-label="Loading articles">
      <div className="h-10 border-b border-gray-200" />
      <div className={`${grid} mt-8`}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[3/2] rounded-lg bg-gray-100 motion-safe:animate-pulse" />
            <div className="mt-4 h-4 w-1/4 rounded bg-gray-100" />
            <div className="mt-3 h-6 w-5/6 rounded bg-gray-100" />
            <div className="mt-3 h-4 w-1/2 rounded bg-gray-100" />
          </div>
        ))}
      </div>
    </div>
  );
}

type SearchParams = Record<string, string | string[] | undefined>;

export default async function BlogsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const read = (name: string) => {
    const value = params[name];
    return ((Array.isArray(value) ? value[0] : value) || "").trim();
  };

  const query: ArticleQuery = {
    search: read("search").slice(0, 100),
    category: read("category"),
    sort: read("sort") === "popular" ? "popular" : "newest",
    page: Math.min(Math.max(1, parseInt(read("page"), 10) || 1), 10000),
  };

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14 lg:px-8">
        <div className="grid grid-cols-1 items-end gap-6 lg:grid-cols-2 lg:gap-16">
          <div>
            <h1 className="font-display text-4xl text-gray-900 sm:text-5xl">
              Articles
            </h1>
            <p className="mt-3 max-w-lg text-lg text-gray-600">
              Ancient Indian knowledge for modern life, in Hindi and English.
            </p>
          </div>
          <SearchForm
            defaultValue={query.search}
            hidden={{
              category: query.category,
              sort: query.sort === "popular" ? "popular" : "",
            }}
            className="w-full lg:justify-self-end"
          />
        </div>

        <div className="mb-8 mt-8 min-h-10">
          <Suspense fallback={null}>
            <Categories query={query} />
          </Suspense>
        </div>

        <Suspense key={listUrl(query)} fallback={<ResultsSkeleton />}>
          <Results query={query} />
        </Suspense>
      </div>
    </div>
  );
}
