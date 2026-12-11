import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleGrid from "@/components/articles/ArticleGrid";
import Pagination from "@/components/articles/Pagination";
import ProfileHeader from "@/components/authors/ProfileHeader";
import { getArticlePage } from "@/lib/articles";
import { getAuthor } from "@/lib/authors";
import { tiro } from "@/lib/fonts";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const author = await getAuthor((await params).id);
  if (!author) return { title: "Author not found", robots: { index: false } };

  const description = author.bio || `Articles by ${author.name}.`;
  return {
    title: author.name,
    description,
    alternates: { canonical: `/authors/${author.id}` },
    openGraph: {
      type: "profile",
      title: author.name,
      description,
      url: `/authors/${author.id}`,
      images: [author.avatar || "/og-image.jpg"],
    },
  };
}

export default async function AuthorPage({ params, searchParams }: PageProps) {
  const author = await getAuthor((await params).id);
  if (!author) notFound();

  const page = Math.min(
    Math.max(1, parseInt(String((await searchParams).page), 10) || 1),
    10000,
  );
  const url = `/authors/${author.id}`;
  const result = await getArticlePage({ author: author.id, page });

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm">
          <Link
            href="/authors"
            className="inline-block py-1 text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline"
          >
            All authors
          </Link>
        </nav>

        <ProfileHeader key={author.id} author={author} />

        <section
          aria-labelledby="articles"
          className="mt-12 border-t border-gray-200 pt-10"
        >
          <h2 id="articles" className="font-display text-3xl text-gray-900">
            {result?.total
              ? `${result.total} ${result.total === 1 ? "article" : "articles"}`
              : "Articles"}
          </h2>
          {result && result.articles.length > 0 ? (
            <>
              <ArticleGrid articles={result.articles} showAuthor={false} />
              <Pagination
                page={page}
                totalPages={result.totalPages}
                href={(n) => (n > 1 ? `${url}?page=${n}` : url)}
              />
            </>
          ) : (
            <p className="mt-4 text-gray-600">
              {!result && "The articles could not be loaded. "}
              {result?.total === 0 &&
                `${author.name} has not published anything yet.`}
              {(!result || result.total > 0) && (
                <a
                  href={url}
                  className="font-semibold text-orange-700 underline-offset-4 hover:underline"
                >
                  {result ? "See the first page" : "Try again"}
                </a>
              )}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
