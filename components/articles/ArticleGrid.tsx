import { Eye, MessageCircle } from "lucide-react";
import type { Article } from "@/lib/articles";
import ArticleCard from "./ArticleCard";
import LikeButton from "./LikeButton";

export const gridClass =
  "grid grid-cols-1 gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3";

interface ArticleGridProps {
  articles: Article[];
  titleAs?: "h2" | "h3";
  /** Off where every article is by the same person. */
  showAuthor?: boolean;
  /** How many covers are visible without scrolling. */
  eager?: number;
}

/** Article cards with their like, comment and view counts. */
export default function ArticleGrid({
  articles,
  titleAs,
  showAuthor,
  eager = 0,
}: ArticleGridProps) {
  return (
    <div className={`${gridClass} mt-8`}>
      {articles.map((article, index) => (
        <ArticleCard
          key={article.id}
          article={article}
          titleAs={titleAs}
          showExcerpt
          showAuthor={showAuthor}
          eager={index < eager}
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
  );
}
