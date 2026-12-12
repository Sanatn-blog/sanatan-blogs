import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import ArticleActions from "@/components/articles/ArticleActions";
import ArticleBody, {
  parseArticle,
  tableOfContents,
} from "@/components/articles/ArticleBody";
import ArticleCard from "@/components/articles/ArticleCard";
import Avatar from "@/components/articles/Avatar";
import Comments from "@/components/articles/Comments";
import EditLink from "@/components/articles/EditLink";
import ViewCounter from "@/components/articles/ViewCounter";
import AuthorCard from "@/components/authors/AuthorCard";
import {
  getArticle,
  getMoreArticles,
  safeDecode,
  type ArticleDetail,
} from "@/lib/articles";
import { tiro } from "@/lib/fonts";
import { SITE_URL } from "@/lib/siteUrl";

export { generateMetadata } from "./metadata";

// Served ready-made; edits show at once through refreshPublicPages.
export const revalidate = 300;

/** Each article is rendered on its first visit and kept, not at build time. */
export function generateStaticParams() {
  return [];
}

const column = "mx-auto w-full max-w-[43rem]";

const categoryUrl = (category: string) =>
  `/blogs?category=${encodeURIComponent(category)}`;

function StructuredData({ article }: { article: ArticleDetail }) {
  const url = `${SITE_URL}${article.path}`;
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "Article",
      headline: article.title,
      description: article.description,
      image: article.image || `${SITE_URL}/og-image.jpg`,
      datePublished: article.publishedAt,
      dateModified: article.updatedAt,
      author: {
        "@type": "Person",
        name: article.author,
        ...(article.writer && {
          url: `${SITE_URL}/authors/${article.writer.id}`,
        }),
      },
      publisher: {
        "@type": "Organization",
        name: "Sanatan Blogs",
        url: SITE_URL,
        logo: { "@type": "ImageObject", url: `${SITE_URL}/logo.png` },
      },
      mainEntityOfPage: url,
      articleSection: article.category,
      keywords: article.tags.join(", "),
      inLanguage: article.lang,
      timeRequired: `PT${article.readingTime}M`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Articles", "/blogs"],
        [article.category, categoryUrl(article.category)],
        [article.title, article.path],
      ].map(([name, path], index) => ({
        "@type": "ListItem",
        position: index + 1,
        name,
        item: `${SITE_URL}${path}`,
      })),
    },
  ];

  return (
    <script
      type="application/ld+json"
      // A title containing "</script>" must not end the element early.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

async function MoreToRead({ article }: { article: ArticleDetail }) {
  const articles = await getMoreArticles(article.id, article.category);
  if (articles.length === 0) return null;

  return (
    <section aria-labelledby="more" className="border-t border-gray-200">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h2 id="more" className="font-display text-3xl text-gray-900">
            More to read
          </h2>
          <Link
            href="/blogs"
            className="font-semibold text-orange-700 underline-offset-4 hover:underline"
          >
            All articles
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((item) => (
            <ArticleCard
              key={item.id}
              article={item}
              sizes="(min-width: 1280px) 384px, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const article = await getArticle(id);
  if (!article) notFound();
  // Old links by id, and slugs in other spellings, move to the one address,
  // so that search engines count them as a single page.
  if (`/blogs/${safeDecode(id)}` !== article.path) {
    permanentRedirect(encodeURI(article.path));
  }

  const blocks = parseArticle(article.content, article.title);
  const contents = tableOfContents(blocks);
  const lang = article.lang === "hi" ? "hi" : undefined;

  return (
    <div className={`${tiro.variable} min-h-screen bg-white`}>
      <StructuredData article={article} />
      <ViewCounter articleId={article.id} />

      <article lang={lang} className="px-4 pb-14 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <header className={column}>
          <nav aria-label="Breadcrumb" className="text-sm">
            <ol className="flex flex-wrap items-center gap-x-2 text-gray-600">
              <li>
                <Link
                  href="/blogs"
                  className="inline-block py-1 underline-offset-4 hover:text-gray-900 hover:underline"
                >
                  Articles
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  href={categoryUrl(article.category)}
                  className="inline-block py-1 font-medium text-orange-700 underline-offset-4 hover:underline"
                >
                  {article.category}
                </Link>
              </li>
            </ol>
          </nav>

          <h1
            lang={lang}
            className="mt-4 text-pretty break-words font-display text-3xl leading-[1.3] text-gray-900 sm:text-[2.75rem] sm:leading-[1.25]"
          >
            {article.title}
          </h1>
          {article.excerpt && (
            <p className="mt-4 text-lg leading-relaxed text-gray-600">
              {article.excerpt}
            </p>
          )}

          <div className="mt-6 flex items-center gap-3">
            <Avatar
              name={article.author}
              src={article.writer?.avatar}
              size={44}
            />
            <div className="min-w-0">
              {article.writer ? (
                <Link
                  href={`/authors/${article.writer.id}`}
                  className="font-semibold text-gray-900 underline-offset-4 hover:underline"
                >
                  {article.author}
                </Link>
              ) : (
                <span className="font-semibold text-gray-900">
                  {article.author}
                </span>
              )}
              <p className="text-sm tabular-nums text-gray-600">
                <time dateTime={article.publishedAt}>{article.date}</time>,{" "}
                {article.readingTime} min read, {article.views}{" "}
                {article.views === 1 ? "view" : "views"}
              </p>
            </div>
            <EditLink articleId={article.id} writerId={article.writer?.id} />
          </div>
        </header>

        {/* Covers carry their own lettering, so they are never cropped. */}
        {article.image && (
          <Image
            src={article.image}
            alt=""
            width={1200}
            height={800}
            priority
            unoptimized={!article.image.includes("//res.cloudinary.com/")}
            sizes="(min-width: 900px) 832px, 100vw"
            className="mx-auto mt-8 h-auto max-h-[75vh] w-auto max-w-full rounded-lg ring-1 ring-gray-900/10 sm:mt-10 lg:max-w-[52rem]"
          />
        )}

        <div className="mt-10 sm:mt-12 xl:mx-auto xl:grid xl:max-w-7xl xl:grid-cols-[minmax(0,1fr)_43rem_minmax(0,1fr)] xl:gap-x-10">
          <div className={`${column} xl:col-start-2 xl:row-start-1`}>
            <ArticleBody blocks={blocks} lang={lang} />
          </div>

          <div
            className={`${column} mt-12 xl:col-start-1 xl:row-start-1 xl:mx-0 xl:mt-0 xl:w-auto xl:max-w-none xl:justify-self-end`}
          >
            <div className="border-t border-gray-200 pt-3 xl:sticky xl:top-28 xl:border-0 xl:pt-0">
              <ArticleActions
                articleId={article.id}
                title={article.title}
                likes={article.likes}
                comments={article.comments}
              />
            </div>
          </div>

          {contents.length > 0 && (
            <nav
              aria-labelledby="contents"
              className="hidden xl:col-start-3 xl:row-start-1 xl:block"
            >
              <div className="sticky top-28 max-h-[calc(100vh-9rem)] max-w-64 overflow-y-auto text-sm">
                <h2 id="contents" className="font-semibold text-gray-900">
                  In this article
                </h2>
                <ol lang={lang} className="mt-2">
                  {contents.map((heading) => (
                    <li key={heading.id}>
                      <a
                        href={`#${heading.id}`}
                        className={`block py-1.5 leading-snug text-gray-600 underline-offset-4 hover:text-gray-900 hover:underline ${
                          heading.level > 2 ? "pl-4" : ""
                        }`}
                      >
                        {heading.text}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>

        {article.tags.length > 0 && (
          <ul
            aria-label="Topics"
            className={`${column} mt-6 flex flex-wrap gap-2 xl:mt-12`}
          >
            {article.tags.map((tag) => (
              <li key={tag}>
                <Link
                  href={`/blogs?search=${encodeURIComponent(tag)}`}
                  className="inline-flex min-h-10 items-center rounded-full border border-gray-300 px-4 text-sm capitalize text-gray-700 transition-colors hover:border-gray-900 hover:text-gray-900"
                >
                  {tag}
                </Link>
              </li>
            ))}
          </ul>
        )}

        {article.writer && (
          <div className={`${column} mt-12`}>
            <AuthorCard author={article.writer} />
          </div>
        )}

        <div className={`${column} mt-12`}>
          <Comments
            key={article.id}
            articleId={article.id}
            initialTotal={article.comments}
          />
        </div>
      </article>

      <Suspense fallback={null}>
        <MoreToRead article={article} />
      </Suspense>
    </div>
  );
}
