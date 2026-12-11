import Image from "next/image";
import ArticleBody, {
  hasHindi,
  parseArticle,
} from "@/components/articles/ArticleBody";
import { readingTime } from "@/lib/articleRules";
import type { ArticleForm } from "./article";

/** The article the way app/blogs/[id]/page.tsx shows it. */
export default function Preview({
  article,
  author,
}: {
  article: ArticleForm;
  author: string;
}) {
  const { title, excerpt, content, category, featuredImage } = article;
  const lang = hasHindi(title + content) ? "hi" : undefined;

  return (
    <article>
      <div className="mx-auto max-w-[43rem]">
        {category && <p className="font-medium text-orange-700">{category}</p>}
        <h2
          lang={lang}
          className="mt-4 text-pretty break-words font-display text-3xl leading-[1.3] text-gray-900 sm:text-[2.75rem] sm:leading-[1.25]"
        >
          {title.trim() || "No title yet"}
        </h2>
        {excerpt.trim() && (
          <p className="mt-4 text-lg leading-relaxed text-gray-600">
            {excerpt}
          </p>
        )}
        <p className="mt-6 text-sm text-gray-600">
          <span className="font-semibold text-gray-900">{author}</span>
          {content.trim() && `, ${readingTime(content)} min read`}
        </p>
      </div>
      {featuredImage && (
        <Image
          src={featuredImage}
          alt=""
          width={1200}
          height={800}
          unoptimized={!featuredImage.includes("//res.cloudinary.com/")}
          sizes="(min-width: 900px) 832px, 100vw"
          className="mx-auto mt-8 h-auto max-h-[75vh] w-auto max-w-full rounded-lg ring-1 ring-gray-900/10 lg:max-w-[52rem]"
        />
      )}
      <div className="mx-auto mt-10 max-w-[43rem]">
        {content.trim() ? (
          <ArticleBody blocks={parseArticle(content, title)} lang={lang} />
        ) : (
          <p className="text-lg text-gray-600">
            The text of your article will show here once you write it.
          </p>
        )}
      </div>
    </article>
  );
}
