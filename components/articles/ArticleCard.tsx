import Image from "next/image";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import type { Article } from "@/lib/articles";

interface ArticleCardProps {
  article: Article;
  /** The large lead article on the homepage. */
  featured?: boolean;
  showExcerpt?: boolean;
  showAuthor?: boolean;
  titleAs?: "h2" | "h3";
  /** For covers visible without scrolling. */
  eager?: boolean;
  sizes?: string;
  /** Extra row under the byline. */
  children?: React.ReactNode;
}

const isHindi = (text: string) => /\p{Script=Devanagari}/u.test(text);

export default function ArticleCard({
  article,
  featured = false,
  showExcerpt = featured,
  showAuthor = true,
  titleAs: Title = featured ? "h2" : "h3",
  eager = featured,
  sizes = "(min-width: 1024px) 300px, (min-width: 640px) 50vw, 100vw",
  children,
}: ArticleCardProps) {
  return (
    <article className="group relative">
      {/* Covers carry their own lettering, so they are never cropped and never
          have text laid over them. The lead cover keeps its own proportions;
          the grid uses 3:2 boxes so the titles line up. */}
      <div
        className={`relative overflow-hidden rounded-lg bg-orange-50 ring-1 ring-gray-900/10 ${
          featured && article.image ? "" : "aspect-[3/2]"
        }`}
      >
        {article.image ? (
          <Image
            src={article.image}
            alt=""
            {...(featured
              ? { width: 1200, height: 800 }
              : { fill: true })}
            priority={eager}
            unoptimized={!article.image.includes("//res.cloudinary.com/")}
            sizes={featured ? "(min-width: 1024px) 600px, 100vw" : sizes}
            className={`transition-transform duration-300 motion-safe:group-hover:scale-[1.02] ${
              featured ? "h-auto w-full" : "object-contain"
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <BookOpen className="h-10 w-10 text-orange-300" aria-hidden />
          </div>
        )}
      </div>

      <p className="mt-4 text-sm font-medium text-orange-700">
        {featured ? `Latest in ${article.category}` : article.category}
      </p>
      <Title
        lang={isHindi(article.title) ? "hi" : undefined}
        className={`mt-1 text-pretty font-display text-gray-900 ${
          featured
            ? "text-2xl leading-snug sm:text-3xl sm:leading-snug"
            : "line-clamp-3 text-xl leading-snug"
        }`}
      >
        <Link
          href={`/blogs/${article.id}`}
          className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-orange-600 group-hover:text-orange-700"
        >
          {article.title}
        </Link>
      </Title>
      {showExcerpt && article.excerpt && (
        <p className="mt-2 line-clamp-2 text-gray-600">{article.excerpt}</p>
      )}
      <p className="mt-3 text-sm text-gray-600">
        {showAuthor && article.author}
        <span className="mt-0.5 block text-gray-500">
          {article.date}, {article.readingTime} min read
        </span>
      </p>
      {children}
    </article>
  );
}
