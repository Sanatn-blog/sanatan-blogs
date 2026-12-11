import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ArticleCard from "@/components/articles/ArticleCard";
import SearchForm from "@/components/articles/SearchForm";
import WriteSection from "@/components/home/WriteSection";
import type { HomeData } from "@/lib/articles";

type DataProps = { data: Promise<HomeData | null> };

const container = "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8";

async function Topics({ data }: DataProps) {
  const topics = (await data)?.topics ?? [];
  if (topics.length === 0) return null;

  return (
    <nav aria-label="Popular topics" className="mt-5">
      <ul className="flex flex-wrap gap-2">
        {topics.map((topic) => (
          <li key={topic}>
            <Link
              href={`/blogs?search=${encodeURIComponent(topic)}`}
              className="inline-flex min-h-10 items-center rounded-full border border-gray-300 px-4 text-sm text-gray-700 transition-colors hover:border-orange-600 hover:text-orange-700"
            >
              <span className="first-letter:uppercase">{topic}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

async function FeaturedArticle({ data }: DataProps) {
  const result = await data;
  const latest = result?.articles[0];
  if (latest) return <ArticleCard article={latest} featured />;

  return (
    <div className="rounded-lg border border-gray-200 bg-orange-50 p-8">
      <h2 className="font-display text-2xl text-gray-900">
        {result ? "The first article is on its way" : "Articles did not load"}
      </h2>
      <p className="mt-2 text-gray-700">
        {result
          ? "Nothing is published yet. Create an account to write one."
          : "Refresh the page, or open the full list to try again."}
      </p>
      <Link
        href={result ? "/register" : "/blogs"}
        className="mt-4 inline-block font-semibold text-orange-700 underline underline-offset-4"
      >
        {result ? "Create an account" : "Open all articles"}
      </Link>
    </div>
  );
}

async function MoreArticles({ data }: DataProps) {
  const articles = (await data)?.articles.slice(1) ?? [];
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="more-articles" className="border-t border-gray-200">
      <div className={`${container} py-14 lg:py-20`}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2
            id="more-articles"
            className="font-display text-3xl text-gray-900 sm:text-4xl"
          >
            More to read
          </h2>
          <Link
            href="/blogs"
            className="inline-flex min-h-10 items-center gap-1.5 font-semibold text-orange-700 hover:text-orange-800"
          >
            All articles
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
        <div className="mt-8 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </section>
  );
}

function FeaturedSkeleton() {
  return (
    <div role="status" aria-label="Loading the latest article">
      <div className="aspect-[3/2] rounded-lg bg-gray-100 motion-safe:animate-pulse" />
      <div className="mt-5 h-7 w-4/5 rounded bg-gray-100" />
      <div className="mt-3 h-4 w-2/5 rounded bg-gray-100" />
    </div>
  );
}

export default function HomePage({ data }: DataProps) {
  return (
    <div className="bg-white">
      <section
        className={`${container} grid grid-cols-1 items-center gap-12 py-10 sm:py-14 lg:grid-cols-2 lg:gap-16 lg:py-16`}
      >
        <div>
          <h1 className="text-balance font-display text-4xl leading-[1.1] text-gray-900 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
            Ancient wisdom for modern life
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-gray-600">
            Articles in Hindi and English on the Vedas, Upanishads, Ramayan and
            yoga, written by the Sanatan Blogs community.
          </p>

          <SearchForm className="mt-8" />

          <Suspense fallback={<div className="mt-5 h-10" />}>
            <Topics data={data} />
          </Suspense>
        </div>

        <Suspense fallback={<FeaturedSkeleton />}>
          <FeaturedArticle data={data} />
        </Suspense>
      </section>

      <Suspense fallback={null}>
        <MoreArticles data={data} />
      </Suspense>

      <WriteSection />
    </div>
  );
}
