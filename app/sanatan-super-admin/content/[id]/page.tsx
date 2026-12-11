"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import {
  ConfirmButton,
  ErrorText,
  Facts,
  Panel,
  StatusBadge,
} from "@/components/admin/ui";
import { Loading } from "@/components/Bones";
import { ArticleSkeleton } from "@/components/admin/skeletons";
import ArticleBody, {
  hasHindi,
  parseArticle,
} from "@/components/articles/ArticleBody";
import {
  LoadFailed,
  primaryButton,
  secondaryButton,
  textLink,
} from "@/components/dashboard/ui";
import { useAction } from "@/hooks/useAction";
import { useLoad } from "@/hooks/useLoad";
import {
  articleActions,
  changeArticles,
  type ArticleAction,
} from "@/lib/adminArticles";
import { ADMIN_PATH } from "@/lib/adminSession";
import { articleProblems } from "@/lib/articleRules";
import { dateFormat } from "@/lib/dates";

interface Article {
  _id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content?: string;
  featuredImage?: string | null;
  category?: string | null;
  tags?: string[];
  status: string;
  /** Null once the account is deleted. */
  author: { _id: string; name: string } | null;
  views: number;
  likes: number;
  comments: number;
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

const day = (date: string) => dateFormat.format(new Date(date));

export default function AdminArticlePage() {
  const { id } = useParams<{ id: string }>();
  const { latest, error, reload } = useLoad<{ article: Article }>(
    `/api/admin/blogs/${id}`,
  );

  return (
    <>
      <Link
        href={`${ADMIN_PATH}/content`}
        className={`inline-flex min-h-11 items-center gap-2 ${textLink}`}
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        All articles
      </Link>
      {error && <LoadFailed message={error} retry={reload} />}
      {!latest && !error && (
        <Loading>
          <ArticleSkeleton />
        </Loading>
      )}
      {latest && <ArticleDetails article={latest.article} onChanged={reload} />}
    </>
  );
}

function ArticleDetails({
  article,
  onChanged,
}: {
  article: Article;
  onChanged: () => void;
}) {
  const content = article.content ?? "";
  const image = article.featuredImage;

  return (
    <>
      <header className="mb-8 mt-4">
        <h1 className="text-pretty font-display text-3xl leading-tight [overflow-wrap:anywhere] sm:text-4xl sm:leading-tight">
          {article.title || "Untitled article"}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-gray-600">
          <StatusBadge status={article.status} />
          <span>
            by{" "}
            {article.author ? (
              <Link
                href={`${ADMIN_PATH}/users/${article.author._id}`}
                className={textLink}
              >
                {article.author.name}
              </Link>
            ) : (
              "a deleted member"
            )}
          </span>
        </div>
      </header>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6 xl:col-start-2 xl:row-start-1">
          <Manage article={article} onChanged={onChanged} />
          <Panel title="Details">
            <div className="px-5 pb-5">
              <Facts
                short
                facts={[
                  ["Views", article.views.toLocaleString("en-IN")],
                  ["Likes", article.likes.toLocaleString("en-IN")],
                  ["Comments", article.comments.toLocaleString("en-IN")],
                  ["Category", article.category || "None"],
                  ["Created", day(article.createdAt)],
                  ["Last changed", day(article.updatedAt)],
                  [
                    "Published",
                    article.publishedAt
                      ? day(article.publishedAt)
                      : "Not published",
                  ],
                  ["Tags", article.tags?.join(", ") || "None"],
                ]}
              />
            </div>
          </Panel>
        </div>

        <Panel title="Article" className="xl:col-start-1 xl:row-start-1">
          <div className="border-t border-gray-200 px-5 py-6 sm:px-8 sm:py-8">
            <div className="mx-auto max-w-[43rem]">
              {article.excerpt && (
                <p className="mb-8 text-lg leading-relaxed text-gray-600 [overflow-wrap:anywhere]">
                  {article.excerpt}
                </p>
              )}
              {image && (
                <Image
                  src={image}
                  alt=""
                  width={1200}
                  height={800}
                  unoptimized={!image.includes("//res.cloudinary.com/")}
                  sizes="(min-width: 768px) 688px, 100vw"
                  className="mx-auto mb-8 h-auto max-h-[60vh] w-auto max-w-full rounded-lg ring-1 ring-gray-900/10"
                />
              )}
              {content.trim() ? (
                <ArticleBody
                  blocks={parseArticle(content, article.title)}
                  lang={hasHindi(content) ? "hi" : undefined}
                />
              ) : (
                <p className="text-gray-600">Nothing is written yet.</p>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </>
  );
}

function Manage({
  article,
  onChanged,
}: {
  article: Article;
  onChanged: () => void;
}) {
  const router = useRouter();
  const { run, busy, error } = useAction();
  const { status } = article;
  const missing =
    status === "draft" || status === "archived"
      ? Object.values(articleProblems(article, true))
      : [];

  const act = async (action: ArticleAction) => {
    const ok = await run(
      () => changeArticles(action, [article._id]),
      `Article ${articleActions[action]}`,
    );
    if (!ok) return;
    if (action === "delete") router.push(`${ADMIN_PATH}/content`);
    else onChanged();
  };

  const button = (action: ArticleAction, name: string, look: string) => (
    <button
      type="button"
      disabled={busy || (action === "publish" && missing.length > 0)}
      onClick={() => act(action)}
      className={`w-full ${look}`}
    >
      {name}
    </button>
  );

  return (
    <Panel title="Manage">
      <div className="space-y-3 px-5 pb-5">
        {status === "published" && (
          <Link
            href={`/blogs/${article.slug}`}
            target="_blank"
            className={`w-full gap-2 ${secondaryButton}`}
          >
            View on the site
            <ExternalLink className="h-4 w-4" aria-hidden />
          </Link>
        )}
        {missing.length > 0 && (
          <div className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-950">
            <p className="font-semibold">Not ready to publish</p>
            <ul className="mt-1 space-y-1">
              {missing.map((problem) => (
                <li key={problem}>{problem}</li>
              ))}
            </ul>
          </div>
        )}
        {(status === "draft" || status === "archived") &&
          button("publish", "Publish", primaryButton)}
        {status === "banned" && button("unban", "Unblock", secondaryButton)}
        {(status === "published" || status === "archived") &&
          button("unpublish", "Move to drafts", secondaryButton)}
        {(status === "published" || status === "draft") &&
          button("archive", "Archive", secondaryButton)}
        <Link
          href={`/write-blog?edit=${article._id}`}
          target="_blank"
          className={`w-full gap-2 ${secondaryButton}`}
        >
          Edit on the site
          <ExternalLink className="h-4 w-4" aria-hidden />
        </Link>
        <p className="text-sm text-gray-600">
          Editing needs your login on the website, not the admin login.
        </p>
        <ErrorText>{error}</ErrorText>
      </div>
      <div className="flex flex-wrap gap-3 border-t border-gray-200 p-5">
        {status !== "banned" && (
          <ConfirmButton
            label="Block"
            question="Block this article? It leaves the site, and the author cannot publish it again."
            disabled={busy}
            onConfirm={() => act("ban")}
          />
        )}
        <ConfirmButton
          label="Delete"
          question="Delete this article? This cannot be undone."
          disabled={busy}
          onConfirm={() => act("delete")}
        />
      </div>
    </Panel>
  );
}
