"use client";

import { Heart } from "lucide-react";
import { useLike } from "@/hooks/useReaderActions";

interface LikeButtonProps {
  articleId: string;
  title: string;
  likes: string[];
}

export default function LikeButton({
  articleId,
  title,
  likes,
}: LikeButtonProps) {
  const { liked, count, busy, toggle } = useLike(articleId, likes);

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      aria-pressed={liked}
      aria-label={`Like ${title}, ${count} ${count === 1 ? "like" : "likes"}`}
      className={`relative z-10 -ml-2 inline-flex min-h-10 items-center gap-1.5 rounded-md px-2 transition-colors hover:bg-red-50 hover:text-red-700 focus-visible:outline-2 focus-visible:outline-orange-600 disabled:opacity-60 ${
        liked ? "text-red-700" : ""
      }`}
    >
      <Heart className={`h-4 w-4 ${liked ? "fill-current" : ""}`} aria-hidden />
      <span className="tabular-nums">{count}</span>
    </button>
  );
}
