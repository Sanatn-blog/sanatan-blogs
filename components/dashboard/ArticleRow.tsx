"use client";

import { useState } from "react";
import Link from "next/link";
import { callApi } from "@/lib/callApi";
import { dateFormat } from "@/lib/dates";
import { quietButton, secondaryButton } from "./ui";

export interface MyArticle {
  _id: string;
  title: string;
  status: string;
  isPublished?: boolean;
  publishedAt?: string;
  updatedAt: string;
  views?: number;
  likes?: string[];
  commentCount: number;
}

export interface MyArticles {
  blogs: MyArticle[];
  pagination: { currentPage: number; totalPages: number; totalBlogs: number };
  stats: {
    totalBlogs: number;
    publishedBlogs: number;
    totalViews: number;
    totalLikes: number;
    totalComments: number;
  };
}

const statusNames: Record<string, string> = {
  draft: "Draft",
  archived: "Archived",
  banned: "Blocked by an admin",
};

const count = (n: number, one: string) =>
  `${n.toLocaleString("en-IN")} ${n === 1 ? one : `${one}s`}`;

const isHindi = (text: string) => /\p{Script=Devanagari}/u.test(text);

interface ArticleRowProps {
  article: MyArticle;
  /** Adds a delete button; called once the article is gone. */
  onDeleted?: () => void;
}

/** One of the member's own articles. */
export default function ArticleRow({ article, onDeleted }: ArticleRowProps) {
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const live = article.status === "published" && article.isPublished !== false;

  const remove = async () => {
    setDeleting(true);
    setError("");
    try {
      await callApi(`/api/blogs/${article._id}`, "DELETE");
      onDeleted?.();
    } catch (error) {
      setError((error as Error).message);
      setDeleting(false);
    }
  };

  return (
    <li className="py-4">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 sm:flex-nowrap">
        <div className="min-w-0 basis-full sm:basis-auto">
          <h3
            lang={isHindi(article.title) ? "hi" : undefined}
            className="line-clamp-2 break-words text-pretty font-display text-lg leading-snug text-gray-900"
          >
            {live ? (
              <Link
                href={`/blogs/${article._id}`}
                className="underline-offset-4 hover:text-orange-700 hover:underline"
              >
                {article.title}
              </Link>
            ) : (
              article.title
            )}
          </h3>
          <p className="mt-1 text-sm tabular-nums text-gray-600">
            {live ? (
              <>
                {dateFormat.format(
                  new Date(article.publishedAt || article.updatedAt),
                )}
                , {count(article.views || 0, "view")},{" "}
                {count(article.likes?.length || 0, "like")},{" "}
                {count(article.commentCount, "comment")}
              </>
            ) : (
              <>
                <span className="font-medium text-gray-900">
                  {statusNames[article.status] || "Not public"}
                </span>
                , last edited {dateFormat.format(new Date(article.updatedAt))}
              </>
            )}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-5">
          <Link
            href={`/write-blog?edit=${article._id}`}
            aria-label={`Edit ${article.title}`}
            className={secondaryButton}
          >
            Edit
          </Link>
          {onDeleted && !confirming && (
            <button
              type="button"
              onClick={() => setConfirming(true)}
              aria-label={`Delete ${article.title}`}
              className={quietButton}
            >
              Delete
            </button>
          )}
        </div>
      </div>

      {confirming && (
        <div
          role="group"
          aria-label="Confirm delete"
          className="mt-3 flex flex-wrap items-center gap-x-5 rounded-lg bg-red-50 px-4 py-1.5 text-sm"
        >
          <span className="py-1.5 text-gray-900">
            Delete this article for good? This cannot be undone.
          </span>
          <button
            type="button"
            onClick={remove}
            disabled={deleting}
            className="min-h-11 font-semibold text-red-700 underline-offset-4 hover:underline disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
          <button
            type="button"
            autoFocus
            onClick={() => setConfirming(false)}
            disabled={deleting}
            className={quietButton}
          >
            Cancel
          </button>
          {error && (
            <p role="alert" className="w-full pb-2 text-red-700">
              {error}
            </p>
          )}
        </div>
      )}
    </li>
  );
}
