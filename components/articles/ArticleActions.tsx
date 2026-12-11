"use client";

import { useEffect, useRef, useState } from "react";
import { Bookmark, Heart, MessageCircle, Share2 } from "lucide-react";
import toast from "react-hot-toast";
import { useBookmark, useLike } from "@/hooks/useReaderActions";

interface ArticleActionsProps {
  articleId: string;
  title: string;
  likes: string[];
  comments: number;
}

const actionClass =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-orange-600 disabled:opacity-60 xl:w-20 xl:flex-col xl:gap-1 xl:py-2.5";

const menuItemClass =
  "block w-full px-4 py-2.5 text-left text-sm text-gray-800 hover:bg-gray-100 focus-visible:bg-gray-100 focus-visible:outline-none";

function ShareButton({ title }: { title: string }) {
  const [url, setUrl] = useState("");
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!boxRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const share = async () => {
    const link = window.location.href.split("#")[0];
    // On phones the system sheet already lists WhatsApp and the rest.
    if (
      typeof navigator.share === "function" &&
      window.matchMedia("(pointer: coarse)").matches
    ) {
      // Rejects when the reader closes the sheet, which is not an error.
      await navigator.share({ title, url: link }).catch(() => {});
      return;
    }
    setUrl(link);
    setOpen(!open);
  };

  const copy = async () => {
    setOpen(false);
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link.");
    }
  };

  const link = encodeURIComponent(url);
  const text = encodeURIComponent(title);
  const targets = [
    ["WhatsApp", `https://wa.me/?text=${text}%20${link}`],
    ["Facebook", `https://www.facebook.com/sharer/sharer.php?u=${link}`],
    ["X", `https://x.com/intent/post?url=${link}&text=${text}`],
  ];

  return (
    <div ref={boxRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={share}
        aria-expanded={open}
        className={actionClass}
      >
        <Share2 className="h-5 w-5" aria-hidden />
        Share
      </button>
      {open && (
        <div className="absolute bottom-full right-0 z-20 mb-2 w-44 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 shadow-lg xl:bottom-auto xl:left-full xl:right-auto xl:top-0 xl:mb-0 xl:ml-2">
          {targets.map(([name, href]) => (
            <a
              key={name}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className={menuItemClass}
            >
              {name}
            </a>
          ))}
          <button type="button" onClick={copy} className={menuItemClass}>
            Copy link
          </button>
        </div>
      )}
    </div>
  );
}

/** A row under the article on small screens, a column beside it on wide ones. */
export default function ArticleActions({
  articleId,
  title,
  likes,
  comments,
}: ArticleActionsProps) {
  const like = useLike(articleId, likes);
  const bookmark = useBookmark(articleId);

  return (
    <div className="-mx-3 flex flex-wrap justify-between sm:justify-start sm:gap-2 xl:mx-0 xl:flex-col">
      <button
        type="button"
        onClick={like.toggle}
        disabled={like.busy}
        aria-pressed={like.liked}
        aria-label={`Like, ${like.count} so far`}
        className={`${actionClass} ${like.liked ? "text-red-700" : ""}`}
      >
        <Heart
          className={`h-5 w-5 ${like.liked ? "fill-current" : ""}`}
          aria-hidden
        />
        <span className="tabular-nums">{like.count}</span>
      </button>
      <a
        href="#comments"
        aria-label={`Comments, ${comments} so far`}
        className={actionClass}
      >
        <MessageCircle className="h-5 w-5" aria-hidden />
        <span className="tabular-nums">{comments}</span>
      </a>
      <button
        type="button"
        onClick={bookmark.toggle}
        disabled={bookmark.busy}
        aria-pressed={bookmark.saved}
        className={`${actionClass} ${bookmark.saved ? "text-orange-700" : ""}`}
      >
        <Bookmark
          className={`h-5 w-5 ${bookmark.saved ? "fill-current" : ""}`}
          aria-hidden
        />
        {bookmark.saved ? "Saved" : "Save"}
      </button>
      <ShareButton title={title} />
    </div>
  );
}
